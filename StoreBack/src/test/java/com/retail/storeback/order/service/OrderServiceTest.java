package com.retail.storeback.order.service;

import com.retail.storeback.category.model.Product;
import com.retail.storeback.category.model.ProductVariant;
import com.retail.storeback.category.repository.ProductVariantRepository;
import com.retail.storeback.inventory.service.InventoryService;
import com.retail.storeback.order.model.Cart;
import com.retail.storeback.order.model.CartItem;
import com.retail.storeback.order.model.Order;
import com.retail.storeback.order.model.OrderItem;
import com.retail.storeback.order.model.OrderStatusEnum;
import com.retail.storeback.order.model.dto.CheckoutRequest;
import com.retail.storeback.order.model.dto.OrderResponse;
import com.retail.storeback.order.model.mapper.OrderMapper;
import com.retail.storeback.order.model.mapper.OrderMapperImpl;
import com.retail.storeback.order.repository.CartRepository;
import com.retail.storeback.order.repository.OrderRepository;
import com.retail.storeback.utils.handleExceptions.InsufficientStockException;
import jakarta.persistence.EntityNotFoundException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private CartRepository cartRepository;

    @Mock
    private ProductVariantRepository productVariantRepository;

    @Mock
    private InventoryService inventoryService;

    private final OrderMapper orderMapper = new OrderMapperImpl();

    private OrderService orderService;

    @BeforeEach
    void setUp() {
        orderService = new OrderService(orderRepository, cartRepository, productVariantRepository, inventoryService, orderMapper);
    }

    @Test
    @DisplayName("Checkout thành công: Trừ kho theo variantId, tạo Order + OrderItem kèm snapshot, xóa giỏ hàng")
    void checkout_whenValid_shouldDeductStockCreateOrderAndClearCart() {
        UUID cartId = UUID.randomUUID();
        UUID customerId = UUID.randomUUID();
        UUID productId = UUID.randomUUID();
        UUID variantId = UUID.randomUUID();

        CartItem cartItem = CartItem.builder()
                .id(UUID.randomUUID())
                .productId(productId)
                .variantId(variantId)
                .productName("Cá Neon Vua")
                .variantName("Size M")
                .productPrice(new BigDecimal("20000.00"))
                .quantity(3)
                .build();

        ArrayList<CartItem> cartItems = new ArrayList<>();
        cartItems.add(cartItem);

        Cart cart = Cart.builder()
                .id(cartId)
                .customerId(customerId)
                .cartItems(cartItems)
                .build();

        Product product = Product.builder()
                .id(productId)
                .name("Cá Neon Vua")
                .active(true)
                .build();
        ProductVariant variant = ProductVariant.builder()
                .id(variantId)
                .product(product)
                .sku("NEON-M")
                .variantName("Size M")
                .sellingPrice(new BigDecimal("20000.00"))
                .active(true)
                .build();

        when(cartRepository.findById(cartId)).thenReturn(Optional.of(cart));
        when(productVariantRepository.findById(variantId)).thenReturn(Optional.of(variant));
        when(inventoryService.deductStockForOrder(variantId, 3)).thenReturn(new BigDecimal("12000.00"));
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> {
            Order o = invocation.getArgument(0);
            o.setId(UUID.randomUUID());
            return o;
        });

        CheckoutRequest request = CheckoutRequest.builder()
                .cartId(cartId)
                .customerId(customerId)
                .customerName("Nguyễn Văn A")
                .customerPhone("0987654321")
                .shippingAddress("123 Đường Cá Cảnh, Quận 1")
                .note("Giao giờ hành chính")
                .build();

        OrderResponse response = orderService.checkout(request);

        assertThat(response).isNotNull();
        assertThat(response.orderCode()).startsWith("ORD-");
        assertThat(response.customerName()).isEqualTo("Nguyễn Văn A");
        assertThat(response.status()).isEqualTo(OrderStatusEnum.PENDING);
        assertThat(response.totalAmount()).isEqualByComparingTo(new BigDecimal("60000.00"));
        assertThat(response.orderItems()).hasSize(1);
        assertThat(response.orderItems().get(0).variantId()).isEqualTo(variantId);
        assertThat(response.orderItems().get(0).skuSnap()).isEqualTo("NEON-M");
        assertThat(response.orderItems().get(0).variantNameSnap()).isEqualTo("Size M");
        assertThat(response.orderItems().get(0).unitCostSnap()).isEqualByComparingTo(new BigDecimal("12000.00"));
        assertThat(response.orderItems().get(0).qty()).isEqualTo(3);

        assertThat(cart.getCartItems()).isEmpty();
        verify(cartRepository, times(1)).save(cart);
        verify(inventoryService, times(1)).deductStockForOrder(variantId, 3);
    }

    @Test
    @DisplayName("Checkout thất bại khi không tìm thấy giỏ hàng")
    void checkout_whenCartNotFound_shouldThrowEntityNotFoundException() {
        UUID cartId = UUID.randomUUID();
        when(cartRepository.findById(cartId)).thenReturn(Optional.empty());

        CheckoutRequest request = CheckoutRequest.builder().cartId(cartId).build();

        assertThatThrownBy(() -> orderService.checkout(request))
                .isInstanceOf(EntityNotFoundException.class)
                .hasMessageContaining(cartId.toString());
    }

    @Test
    @DisplayName("Checkout thất bại khi giỏ hàng trống")
    void checkout_whenCartIsEmpty_shouldThrowIllegalArgumentException() {
        UUID cartId = UUID.randomUUID();
        Cart cart = Cart.builder().id(cartId).cartItems(new ArrayList<>()).build();
        when(cartRepository.findById(cartId)).thenReturn(Optional.of(cart));

        CheckoutRequest request = CheckoutRequest.builder().cartId(cartId).build();

        assertThatThrownBy(() -> orderService.checkout(request))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("empty cart");
    }

    @Test
    @DisplayName("Checkout thất bại khi biến thể sản phẩm ngừng bán")
    void checkout_whenVariantInactive_shouldThrowIllegalArgumentException() {
        UUID cartId = UUID.randomUUID();
        UUID productId = UUID.randomUUID();
        UUID variantId = UUID.randomUUID();

        CartItem cartItem = CartItem.builder()
                .productId(productId)
                .variantId(variantId)
                .productName("Cá Đã Hết Hàng")
                .productPrice(BigDecimal.TEN)
                .quantity(1)
                .build();

        ArrayList<CartItem> cartItems = new ArrayList<>();
        cartItems.add(cartItem);
        Cart cart = Cart.builder().id(cartId).cartItems(cartItems).build();

        Product product = Product.builder().id(productId).name("Cá Đã Hết Hàng").active(false).build();
        ProductVariant variant = ProductVariant.builder().id(variantId).product(product).sku("OLD").active(false).build();

        when(cartRepository.findById(cartId)).thenReturn(Optional.of(cart));
        when(productVariantRepository.findById(variantId)).thenReturn(Optional.of(variant));

        CheckoutRequest request = CheckoutRequest.builder().cartId(cartId).build();

        assertThatThrownBy(() -> orderService.checkout(request))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("no longer active");
    }

    @Test
    @DisplayName("Checkout thất bại và ném InsufficientStockException khi tồn kho không đủ")
    void checkout_whenInsufficientStock_shouldThrowInsufficientStockException() {
        UUID cartId = UUID.randomUUID();
        UUID productId = UUID.randomUUID();
        UUID variantId = UUID.randomUUID();

        CartItem cartItem = CartItem.builder()
                .productId(productId)
                .variantId(variantId)
                .productName("Cá Rồng")
                .productPrice(new BigDecimal("5000000.00"))
                .quantity(10)
                .build();

        ArrayList<CartItem> cartItems = new ArrayList<>();
        cartItems.add(cartItem);
        Cart cart = Cart.builder().id(cartId).cartItems(cartItems).build();

        Product product = Product.builder().id(productId).name("Cá Rồng").active(true).build();
        ProductVariant variant = ProductVariant.builder().id(variantId).product(product).sku("RONG-L").active(true).build();

        when(cartRepository.findById(cartId)).thenReturn(Optional.of(cart));
        when(productVariantRepository.findById(variantId)).thenReturn(Optional.of(variant));
        when(inventoryService.deductStockForOrder(variantId, 10))
                .thenThrow(new InsufficientStockException("Tồn kho không đủ cho biến thể: " + variantId));

        CheckoutRequest request = CheckoutRequest.builder().cartId(cartId).build();

        assertThatThrownBy(() -> orderService.checkout(request))
                .isInstanceOf(InsufficientStockException.class)
                .hasMessageContaining("Tồn kho không đủ");

        verify(orderRepository, never()).save(any(Order.class));
    }

    @Test
    @DisplayName("Lấy đơn hàng theo ID thành công")
    void getOrderById_whenExists_shouldReturnResponse() {
        UUID orderId = UUID.randomUUID();
        Order order = Order.builder()
                .id(orderId)
                .orderCode("ORD-20261120-001")
                .customerName("Khách Mua Cá")
                .totalAmount(new BigDecimal("100000.00"))
                .status(OrderStatusEnum.PENDING)
                .build();

        when(orderRepository.findById(orderId)).thenReturn(Optional.of(order));

        OrderResponse response = orderService.getOrderById(orderId);

        assertThat(response).isNotNull();
        assertThat(response.orderId()).isEqualTo(orderId);
        assertThat(response.orderCode()).isEqualTo("ORD-20261120-001");
    }

    @Test
    @DisplayName("Cập nhật trạng thái đơn sang CANCELLED thì hoàn tồn kho theo variantId")
    void updateOrderStatus_whenCancelled_shouldReturnStockToInventory() {
        UUID orderId = UUID.randomUUID();
        UUID productId = UUID.randomUUID();
        UUID variantId = UUID.randomUUID();

        OrderItem item = OrderItem.builder()
                .productId(productId)
                .variantId(variantId)
                .qty(5)
                .unitPrice(BigDecimal.TEN)
                .unitCostSnap(BigDecimal.ONE)
                .build();

        Order order = Order.builder()
                .id(orderId)
                .orderCode("ORD-CANCEL")
                .status(OrderStatusEnum.CONFIRMED)
                .orderItems(List.of(item))
                .build();

        when(orderRepository.findById(orderId)).thenReturn(Optional.of(order));
        when(orderRepository.save(any(Order.class))).thenAnswer(i -> i.getArgument(0));

        OrderResponse response = orderService.updateOrderStatus(orderId, OrderStatusEnum.CANCELLED);

        assertThat(response.status()).isEqualTo(OrderStatusEnum.CANCELLED);
        verify(inventoryService, times(1)).returnStockForCancel(variantId, 5, orderId);
    }

    @Test
    @DisplayName("Cập nhật trạng thái đơn đã hủy ném IllegalArgumentException")
    void updateOrderStatus_whenAlreadyCancelled_shouldThrowIllegalArgumentException() {
        UUID orderId = UUID.randomUUID();
        Order order = Order.builder()
                .id(orderId)
                .status(OrderStatusEnum.CANCELLED)
                .build();

        when(orderRepository.findById(orderId)).thenReturn(Optional.of(order));

        assertThatThrownBy(() -> orderService.updateOrderStatus(orderId, OrderStatusEnum.CONFIRMED))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("already cancelled");

        verify(orderRepository, never()).save(any(Order.class));
    }
}
