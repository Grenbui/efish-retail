package com.retail.storeback.order.service;

import com.retail.storeback.category.model.Product;
import com.retail.storeback.category.model.ProductVariant;
import com.retail.storeback.category.repository.ProductVariantRepository;
import com.retail.storeback.order.model.Cart;
import com.retail.storeback.order.model.CartItem;
import com.retail.storeback.order.model.dto.CartItemRequest;
import com.retail.storeback.order.model.dto.CartResponse;
import com.retail.storeback.order.model.mapper.CartMapper;
import com.retail.storeback.order.model.mapper.CartMapperImpl;
import com.retail.storeback.order.repository.CartRepository;
import jakarta.persistence.EntityNotFoundException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CartServiceTest {

    @Mock
    private CartRepository cartRepository;

    @Mock
    private ProductVariantRepository productVariantRepository;

    private final CartMapper cartMapper = new CartMapperImpl();

    private CartService cartService;

    @BeforeEach
    void setUp() {
        cartService = new CartService(cartRepository, productVariantRepository, cartMapper);
    }

    @Test
    @DisplayName("Lấy giỏ hàng theo ID thành công")
    void getCartById_whenExists_shouldReturnCartResponse() {
        UUID cartId = UUID.randomUUID();
        Cart cart = Cart.builder()
                .id(cartId)
                .cartItems(new ArrayList<>())
                .build();

        when(cartRepository.findById(cartId)).thenReturn(Optional.of(cart));

        CartResponse response = cartService.getCartById(cartId);

        assertThat(response).isNotNull();
        assertThat(response.cartId()).isEqualTo(cartId);
        assertThat(response.items()).isEmpty();
    }

    @Test
    @DisplayName("Lấy giỏ hàng theo ID không tồn tại ném EntityNotFoundException")
    void getCartById_whenNotFound_shouldThrowEntityNotFoundException() {
        UUID cartId = UUID.randomUUID();
        when(cartRepository.findById(cartId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> cartService.getCartById(cartId))
                .isInstanceOf(EntityNotFoundException.class)
                .hasMessageContaining(cartId.toString());
    }

    @Test
    @DisplayName("Thêm biến thể sản phẩm vào giỏ hàng thành công khi chưa có trong giỏ")
    void addItemToCart_whenNewItem_shouldAddToCart() {
        UUID cartId = UUID.randomUUID();
        Cart cart = Cart.builder().id(cartId).cartItems(new ArrayList<>()).build();

        UUID productId = UUID.randomUUID();
        UUID variantId = UUID.randomUUID();
        Product product = Product.builder()
                .id(productId)
                .name("Cá Bảy Màu Koi")
                .active(true)
                .build();
        ProductVariant variant = ProductVariant.builder()
                .id(variantId)
                .product(product)
                .sku("GUP-KOI-M")
                .variantName("Size M")
                .sellingPrice(new BigDecimal("40000.00"))
                .active(true)
                .build();

        when(cartRepository.findById(cartId)).thenReturn(Optional.of(cart));
        when(productVariantRepository.findById(variantId)).thenReturn(Optional.of(variant));
        when(cartRepository.save(any(Cart.class))).thenAnswer(i -> i.getArgument(0));

        CartItemRequest request = CartItemRequest.builder()
                .variantId(variantId)
                .quantity(2)
                .build();

        CartResponse response = cartService.addItemToCart(cartId, request);

        assertThat(response).isNotNull();
        assertThat(response.items()).hasSize(1);
        assertThat(response.items().get(0).variantId()).isEqualTo(variantId);
        assertThat(response.items().get(0).productName()).isEqualTo("Cá Bảy Màu Koi");
        assertThat(response.items().get(0).variantName()).isEqualTo("Size M");
        assertThat(response.items().get(0).quantity()).isEqualTo(2);
        assertThat(response.totalAmount()).isEqualByComparingTo(new BigDecimal("80000.00"));
        assertThat(response.totalQuantity()).isEqualTo(2);
    }

    @Test
    @DisplayName("Thêm hai biến thể khác nhau của cùng một sản phẩm tạo thành 2 dòng riêng trong giỏ")
    void addItemToCart_whenDifferentVariantsOfSameProduct_shouldKeepSeparateItems() {
        UUID cartId = UUID.randomUUID();
        UUID productId = UUID.randomUUID();
        UUID variantSId = UUID.randomUUID();
        UUID variantMId = UUID.randomUUID();

        CartItem existingS = CartItem.builder()
                .id(UUID.randomUUID())
                .productId(productId)
                .variantId(variantSId)
                .productName("Cám Tetra")
                .variantName("Hũ 50g")
                .productPrice(new BigDecimal("50000.00"))
                .quantity(1)
                .build();
        ArrayList<CartItem> items = new ArrayList<>();
        items.add(existingS);
        Cart cart = Cart.builder().id(cartId).cartItems(items).build();
        existingS.setCart(cart);

        Product product = Product.builder().id(productId).name("Cám Tetra").active(true).build();
        ProductVariant variantM = ProductVariant.builder()
                .id(variantMId)
                .product(product)
                .sku("FOOD-100G")
                .variantName("Hũ 100g")
                .sellingPrice(new BigDecimal("90000.00"))
                .active(true)
                .build();

        when(cartRepository.findById(cartId)).thenReturn(Optional.of(cart));
        when(productVariantRepository.findById(variantMId)).thenReturn(Optional.of(variantM));
        when(cartRepository.save(any(Cart.class))).thenAnswer(i -> i.getArgument(0));

        CartResponse response = cartService.addItemToCart(cartId, CartItemRequest.builder()
                .variantId(variantMId)
                .quantity(2)
                .build());

        assertThat(response.items()).hasSize(2);
        assertThat(response.totalQuantity()).isEqualTo(3);
        assertThat(response.totalAmount()).isEqualByComparingTo(new BigDecimal("230000.00"));
    }

    @Test
    @DisplayName("Thêm biến thể đã có trong giỏ hàng thì cộng dồn số lượng")
    void addItemToCart_whenExistingItem_shouldIncrementQuantity() {
        UUID cartId = UUID.randomUUID();
        UUID productId = UUID.randomUUID();
        UUID variantId = UUID.randomUUID();

        CartItem existingItem = CartItem.builder()
                .id(UUID.randomUUID())
                .productId(productId)
                .variantId(variantId)
                .productName("Cá Neon")
                .variantName("Size S")
                .productPrice(new BigDecimal("10000.00"))
                .quantity(3)
                .build();

        ArrayList<CartItem> items = new ArrayList<>();
        items.add(existingItem);
        Cart cart = Cart.builder().id(cartId).cartItems(items).build();
        existingItem.setCart(cart);

        Product product = Product.builder().id(productId).name("Cá Neon").active(true).build();
        ProductVariant variant = ProductVariant.builder()
                .id(variantId)
                .product(product)
                .sku("NEON-S")
                .variantName("Size S")
                .sellingPrice(new BigDecimal("10000.00"))
                .active(true)
                .build();

        when(cartRepository.findById(cartId)).thenReturn(Optional.of(cart));
        when(productVariantRepository.findById(variantId)).thenReturn(Optional.of(variant));
        when(cartRepository.save(any(Cart.class))).thenAnswer(i -> i.getArgument(0));

        CartItemRequest request = CartItemRequest.builder()
                .variantId(variantId)
                .quantity(5)
                .build();

        CartResponse response = cartService.addItemToCart(cartId, request);

        assertThat(response.items()).hasSize(1);
        assertThat(response.items().get(0).quantity()).isEqualTo(8);
        assertThat(response.totalAmount()).isEqualByComparingTo(new BigDecimal("80000.00"));
    }

    @Test
    @DisplayName("Thêm vào giỏ hàng thất bại khi số lượng <= 0")
    void addItemToCart_whenQuantityInvalid_shouldThrowIllegalArgumentException() {
        UUID cartId = UUID.randomUUID();
        CartItemRequest request = CartItemRequest.builder()
                .variantId(UUID.randomUUID())
                .quantity(0)
                .build();

        assertThatThrownBy(() -> cartService.addItemToCart(cartId, request))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("greater than zero");
    }

    @Test
    @DisplayName("Thêm vào giỏ hàng thất bại khi biến thể ngừng bán (active = false)")
    void addItemToCart_whenVariantInactive_shouldThrowIllegalArgumentException() {
        UUID cartId = UUID.randomUUID();
        Cart cart = Cart.builder().id(cartId).cartItems(new ArrayList<>()).build();

        UUID productId = UUID.randomUUID();
        UUID variantId = UUID.randomUUID();
        Product product = Product.builder().id(productId).name("Cá Ngừng Bán").active(true).build();
        ProductVariant variant = ProductVariant.builder()
                .id(variantId)
                .product(product)
                .sku("INACTIVE-SKU")
                .variantName("Size M")
                .sellingPrice(BigDecimal.TEN)
                .active(false)
                .build();

        when(cartRepository.findById(cartId)).thenReturn(Optional.of(cart));
        when(productVariantRepository.findById(variantId)).thenReturn(Optional.of(variant));

        CartItemRequest request = CartItemRequest.builder()
                .variantId(variantId)
                .quantity(1)
                .build();

        assertThatThrownBy(() -> cartService.addItemToCart(cartId, request))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("not active for sale");
    }

    @Test
    @DisplayName("Cập nhật số lượng sản phẩm trong giỏ thành công")
    void updateItemQuantity_whenQuantityPositive_shouldUpdateQuantity() {
        UUID cartId = UUID.randomUUID();
        UUID cartItemId = UUID.randomUUID();

        CartItem item = CartItem.builder()
                .id(cartItemId)
                .productId(UUID.randomUUID())
                .variantId(UUID.randomUUID())
                .productName("Cá Guppy")
                .productPrice(new BigDecimal("50000.00"))
                .quantity(2)
                .build();

        ArrayList<CartItem> items = new ArrayList<>();
        items.add(item);
        Cart cart = Cart.builder().id(cartId).cartItems(items).build();

        when(cartRepository.findById(cartId)).thenReturn(Optional.of(cart));
        when(cartRepository.save(any(Cart.class))).thenAnswer(i -> i.getArgument(0));

        CartResponse response = cartService.updateItemQuantity(cartId, cartItemId, 5);

        assertThat(response.items().get(0).quantity()).isEqualTo(5);
        assertThat(response.totalAmount()).isEqualByComparingTo(new BigDecimal("250000.00"));
    }

    @Test
    @DisplayName("Cập nhật số lượng về 0 thì tự động xóa mục khỏi giỏ hàng")
    void updateItemQuantity_whenQuantityZero_shouldRemoveItem() {
        UUID cartId = UUID.randomUUID();
        UUID cartItemId = UUID.randomUUID();

        CartItem item = CartItem.builder()
                .id(cartItemId)
                .productId(UUID.randomUUID())
                .variantId(UUID.randomUUID())
                .productName("Cá Guppy")
                .productPrice(BigDecimal.TEN)
                .quantity(2)
                .build();

        ArrayList<CartItem> items = new ArrayList<>();
        items.add(item);
        Cart cart = Cart.builder().id(cartId).cartItems(items).build();

        when(cartRepository.findById(cartId)).thenReturn(Optional.of(cart));
        when(cartRepository.save(any(Cart.class))).thenAnswer(i -> i.getArgument(0));

        CartResponse response = cartService.updateItemQuantity(cartId, cartItemId, 0);

        assertThat(response.items()).isEmpty();
        assertThat(response.totalAmount()).isEqualByComparingTo(BigDecimal.ZERO);
    }

    @Test
    @DisplayName("Xóa một mục khỏi giỏ hàng thành công")
    void removeItemFromCart_whenItemExists_shouldRemove() {
        UUID cartId = UUID.randomUUID();
        UUID cartItemId = UUID.randomUUID();

        CartItem item = CartItem.builder()
                .id(cartItemId)
                .productId(UUID.randomUUID())
                .variantId(UUID.randomUUID())
                .productName("Cá")
                .productPrice(BigDecimal.TEN)
                .quantity(1)
                .build();

        ArrayList<CartItem> items = new ArrayList<>();
        items.add(item);
        Cart cart = Cart.builder().id(cartId).cartItems(items).build();

        when(cartRepository.findById(cartId)).thenReturn(Optional.of(cart));
        when(cartRepository.save(any(Cart.class))).thenAnswer(i -> i.getArgument(0));

        CartResponse response = cartService.removeItemFromCart(cartId, cartItemId);

        assertThat(response.items()).isEmpty();
    }

    @Test
    @DisplayName("Xóa trắng toàn bộ giỏ hàng thành công")
    void clearCart_whenCalled_shouldClearAllItems() {
        UUID cartId = UUID.randomUUID();

        CartItem item1 = CartItem.builder().id(UUID.randomUUID()).productId(UUID.randomUUID()).variantId(UUID.randomUUID()).productPrice(BigDecimal.TEN).quantity(1).build();
        CartItem item2 = CartItem.builder().id(UUID.randomUUID()).productId(UUID.randomUUID()).variantId(UUID.randomUUID()).productPrice(BigDecimal.TEN).quantity(2).build();

        ArrayList<CartItem> items = new ArrayList<>();
        items.add(item1);
        items.add(item2);
        Cart cart = Cart.builder().id(cartId).cartItems(items).build();

        when(cartRepository.findById(cartId)).thenReturn(Optional.of(cart));
        when(cartRepository.save(any(Cart.class))).thenAnswer(i -> i.getArgument(0));

        CartResponse response = cartService.clearCart(cartId);

        assertThat(response.items()).isEmpty();
        assertThat(response.totalQuantity()).isEqualTo(0);
    }
}
