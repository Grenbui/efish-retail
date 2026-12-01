package com.retail.storeback.category.service;

import com.retail.storeback.category.model.Category;
import com.retail.storeback.category.model.Product;
import com.retail.storeback.category.model.ProductVariant;
import com.retail.storeback.category.model.dto.ProductRequest;
import com.retail.storeback.category.model.dto.ProductResponse;
import com.retail.storeback.category.model.dto.ProductVariantRequest;
import com.retail.storeback.category.model.mapper.ProductMapper;
import com.retail.storeback.category.model.mapper.ProductMapperImpl;
import com.retail.storeback.category.model.mapper.ProductVariantMapper;
import com.retail.storeback.category.model.mapper.ProductVariantMapperImpl;
import com.retail.storeback.category.repository.CategoryRepository;
import com.retail.storeback.category.repository.ProductRepository;
import com.retail.storeback.category.repository.ProductVariantRepository;
import jakarta.persistence.EntityNotFoundException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

    @Mock
    private ProductRepository productRepository;

    @Mock
    private ProductVariantRepository productVariantRepository;

    @Mock
    private CategoryRepository categoryRepository;

    private final ProductVariantMapper productVariantMapper = new ProductVariantMapperImpl();
    private final ProductMapper productMapper = new ProductMapperImpl(productVariantMapper);

    private ProductService productService;

    private Category sampleCategory;
    private UUID categoryId;

    @BeforeEach
    void setUp() {
        productService = new ProductService(
                productRepository,
                productVariantRepository,
                categoryRepository,
                productMapper,
                productVariantMapper
        );

        categoryId = UUID.randomUUID();
        sampleCategory = Category.builder()
                .id(categoryId)
                .name("Cá Tetra")
                .description("Cá thủy sinh")
                .build();
    }

    @Test
    @DisplayName("Tạo sản phẩm với nhiều biến thể thành công và tính đúng khoảng giá")
    void create_whenValidProductWithVariants_shouldCreateAndReturnProductResponse() {
        ProductRequest request = ProductRequest.builder()
                .categoryId(categoryId)
                .productName("Cá Neon Vua")
                .productDescription("Màu sắc óng ánh, khỏe mạnh")
                .imageUrl("https://example.com/neon.jpg")
                .active(true)
                .variants(List.of(
                        ProductVariantRequest.builder()
                                .sku("FISH-NEON-S")
                                .variantGroup("Kích cỡ")
                                .variantName("Size S (2cm)")
                                .sellingPrice(new BigDecimal("15000.00"))
                                .isDefault(true)
                                .build(),
                        ProductVariantRequest.builder()
                                .sku("FISH-NEON-M")
                                .variantGroup("Kích cỡ")
                                .variantName("Size M (3-4cm)")
                                .sellingPrice(new BigDecimal("25000.00"))
                                .isDefault(false)
                                .build()
                ))
                .build();

        when(productVariantRepository.existsBySku("FISH-NEON-S")).thenReturn(false);
        when(productVariantRepository.existsBySku("FISH-NEON-M")).thenReturn(false);
        when(categoryRepository.findById(categoryId)).thenReturn(Optional.of(sampleCategory));

        UUID generatedId = UUID.randomUUID();
        when(productRepository.save(any(Product.class))).thenAnswer(invocation -> {
            Product p = invocation.getArgument(0);
            p.setId(generatedId);
            return p;
        });

        ProductResponse response = productService.create(request);

        assertThat(response).isNotNull();
        assertThat(response.productId()).isEqualTo(generatedId);
        assertThat(response.categoryId()).isEqualTo(categoryId);
        assertThat(response.categoryName()).isEqualTo("Cá Tetra");
        assertThat(response.productName()).isEqualTo("Cá Neon Vua");
        assertThat(response.minPrice()).isEqualByComparingTo(new BigDecimal("15000.00"));
        assertThat(response.maxPrice()).isEqualByComparingTo(new BigDecimal("25000.00"));
        assertThat(response.variants()).hasSize(2);
        assertThat(response.variants().get(0).isDefault()).isTrue();
        assertThat(response.variants().get(0).variantGroup()).isEqualTo("Kích cỡ");
        verify(productRepository, times(1)).save(any(Product.class));
    }

    @Test
    @DisplayName("Tạo sản phẩm theo kiểu cũ (không truyền variants) tự động tạo 1 biến thể mặc định")
    void create_whenLegacyFieldsOnly_shouldAutoCreateDefaultVariant() {
        ProductRequest request = ProductRequest.builder()
                .categoryId(categoryId)
                .sku("FOOD-TETRA-100G")
                .productName("Cám Tetra Bits")
                .sizeLabel("Hũ 100g")
                .sellingPrice(new BigDecimal("95000.00"))
                .active(true)
                .build();

        when(productVariantRepository.existsBySku("FOOD-TETRA-100G")).thenReturn(false);
        when(categoryRepository.findById(categoryId)).thenReturn(Optional.of(sampleCategory));
        when(productRepository.save(any(Product.class))).thenAnswer(invocation -> {
            Product p = invocation.getArgument(0);
            p.setId(UUID.randomUUID());
            return p;
        });

        ProductResponse response = productService.create(request);

        assertThat(response.variants()).hasSize(1);
        assertThat(response.variants().get(0).sku()).isEqualTo("FOOD-TETRA-100G");
        assertThat(response.variants().get(0).variantName()).isEqualTo("Hũ 100g");
        assertThat(response.variants().get(0).isDefault()).isTrue();
        assertThat(response.minPrice()).isEqualByComparingTo(new BigDecimal("95000.00"));
    }

    @Test
    @DisplayName("Tạo sản phẩm ném IllegalArgumentException khi trùng SKU")
    void create_whenSkuAlreadyExists_shouldThrowIllegalArgumentException() {
        ProductRequest request = ProductRequest.builder()
                .categoryId(categoryId)
                .sku("FISH-DUPLICATE-SKU")
                .productName("Cá Bảy Màu Dumbo")
                .sellingPrice(new BigDecimal("50000.00"))
                .build();

        when(productVariantRepository.existsBySku("FISH-DUPLICATE-SKU")).thenReturn(true);

        assertThatThrownBy(() -> productService.create(request))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("SKU already exists: FISH-DUPLICATE-SKU");

        verify(productRepository, never()).save(any(Product.class));
    }

    @Test
    @DisplayName("Tạo sản phẩm ném EntityNotFoundException khi Category không tồn tại")
    void create_whenCategoryNotFound_shouldThrowEntityNotFoundException() {
        ProductRequest request = ProductRequest.builder()
                .categoryId(categoryId)
                .sku("FISH-BETTA-HALFMOON")
                .productName("Cá Betta Halfmoon")
                .sellingPrice(new BigDecimal("120000.00"))
                .build();

        when(productVariantRepository.existsBySku("FISH-BETTA-HALFMOON")).thenReturn(false);
        when(categoryRepository.findById(categoryId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> productService.create(request))
                .isInstanceOf(EntityNotFoundException.class)
                .hasMessageContaining("Category not found with id: " + categoryId);

        verify(productRepository, never()).save(any(Product.class));
    }

    @Test
    @DisplayName("Lấy sản phẩm theo ID hợp lệ trả về ProductResponse kèm danh sách variants")
    void getProductById_whenIdExists_shouldReturnProductResponse() {
        UUID productId = UUID.randomUUID();
        Product product = Product.builder()
                .id(productId)
                .category(sampleCategory)
                .name("Betta Fancy Cooper")
                .active(true)
                .variants(new ArrayList<>())
                .build();
        ProductVariant variant = ProductVariant.builder()
                .id(UUID.randomUUID())
                .sku("FISH-BETTA-001")
                .variantGroup("Kích cỡ")
                .variantName("Size L (5-6cm)")
                .sellingPrice(new BigDecimal("150000.00"))
                .isDefault(true)
                .active(true)
                .build();
        product.addVariant(variant);

        when(productRepository.findById(productId)).thenReturn(Optional.of(product));

        ProductResponse response = productService.getProductById(productId);

        assertThat(response).isNotNull();
        assertThat(response.productId()).isEqualTo(productId);
        assertThat(response.categoryName()).isEqualTo("Cá Tetra");
        assertThat(response.productName()).isEqualTo("Betta Fancy Cooper");
        assertThat(response.minPrice()).isEqualByComparingTo(new BigDecimal("150000.00"));
        assertThat(response.variants()).hasSize(1);
        assertThat(response.variants().get(0).sku()).isEqualTo("FISH-BETTA-001");
        assertThat(response.variants().get(0).variantName()).isEqualTo("Size L (5-6cm)");
    }

    @Test
    @DisplayName("Lấy sản phẩm theo ID không tồn tại ném EntityNotFoundException")
    void getProductById_whenIdNotFound_shouldThrowEntityNotFoundException() {
        UUID productId = UUID.randomUUID();
        when(productRepository.findById(productId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> productService.getProductById(productId))
                .isInstanceOf(EntityNotFoundException.class)
                .hasMessageContaining("Product not found with id: " + productId);
    }

    @Test
    @DisplayName("Lấy toàn bộ danh sách sản phẩm trả về danh sách đầy đủ")
    void getAllProducts_whenCalled_shouldReturnList() {
        Product p1 = Product.builder().id(UUID.randomUUID()).category(sampleCategory).name("Cá 1").variants(new ArrayList<>()).build();
        Product p2 = Product.builder().id(UUID.randomUUID()).category(sampleCategory).name("Cá 2").variants(new ArrayList<>()).build();
        when(productRepository.findAll()).thenReturn(List.of(p1, p2));

        List<ProductResponse> list = productService.getAllProducts();

        assertThat(list).hasSize(2);
    }

    @Test
    @DisplayName("Lọc sản phẩm theo CategoryId trả về danh sách sản phẩm của danh mục")
    void getProductsByCategory_whenHasProducts_shouldReturnList() {
        Product p = Product.builder().id(UUID.randomUUID()).category(sampleCategory).name("Cá Guppy Rồng Đỏ").variants(new ArrayList<>()).build();
        p.addVariant(ProductVariant.builder().id(UUID.randomUUID()).sku("GUP-RED").variantName("Size M").sellingPrice(BigDecimal.TEN).isDefault(true).build());
        when(productRepository.findByCategoryId(categoryId)).thenReturn(List.of(p));

        List<ProductResponse> list = productService.getProductsByCategory(categoryId);

        assertThat(list).hasSize(1);
        assertThat(list.get(0).variants().get(0).sku()).isEqualTo("GUP-RED");
    }

    @Test
    @DisplayName("Lọc sản phẩm theo CategoryId trả về danh sách rỗng khi chưa có sản phẩm")
    void getProductsByCategory_whenNoProducts_shouldReturnEmptyList() {
        when(productRepository.findByCategoryId(categoryId)).thenReturn(Collections.emptyList());

        List<ProductResponse> list = productService.getProductsByCategory(categoryId);

        assertThat(list).isEmpty();
    }

    @Test
    @DisplayName("Cập nhật tên sản phẩm và thông tin biến thể mặc định thành công")
    void update_whenValid_shouldUpdateProductAndDefaultVariant() {
        UUID productId = UUID.randomUUID();
        Product existing = Product.builder()
                .id(productId)
                .category(sampleCategory)
                .name("Cá Cũ")
                .active(true)
                .variants(new ArrayList<>())
                .build();
        existing.addVariant(ProductVariant.builder()
                .id(UUID.randomUUID())
                .sku("FISH-001")
                .variantGroup("Kích cỡ")
                .variantName("Size S")
                .sellingPrice(new BigDecimal("10000.00"))
                .isDefault(true)
                .active(true)
                .build());

        when(productRepository.findById(productId)).thenReturn(Optional.of(existing));
        when(productRepository.save(any(Product.class))).thenAnswer(invocation -> invocation.getArgument(0));

        ProductRequest updateRequest = ProductRequest.builder()
                .productName("Cá Mới Đã Cập Nhật")
                .sizeLabel("Size XL (7-8cm)")
                .sellingPrice(new BigDecimal("250000.00"))
                .build();

        ProductResponse response = productService.update(updateRequest, productId);

        assertThat(response).isNotNull();
        assertThat(response.productName()).isEqualTo("Cá Mới Đã Cập Nhật");
        assertThat(response.variants().get(0).variantName()).isEqualTo("Size XL (7-8cm)");
        assertThat(response.variants().get(0).sellingPrice()).isEqualByComparingTo(new BigDecimal("250000.00"));
        assertThat(response.variants().get(0).sku()).isEqualTo("FISH-001");
    }

    @Test
    @DisplayName("Cập nhật SKU trùng với biến thể khác ném IllegalArgumentException")
    void update_whenSkuChangedToExistingSku_shouldThrowIllegalArgumentException() {
        UUID productId = UUID.randomUUID();
        Product existing = Product.builder()
                .id(productId)
                .category(sampleCategory)
                .name("Cá A")
                .variants(new ArrayList<>())
                .build();
        existing.addVariant(ProductVariant.builder()
                .id(UUID.randomUUID())
                .sku("ORIGINAL-SKU")
                .variantName("Size M")
                .sellingPrice(BigDecimal.TEN)
                .isDefault(true)
                .build());

        when(productRepository.findById(productId)).thenReturn(Optional.of(existing));
        when(productVariantRepository.existsBySku("ANOTHER-EXISTING-SKU")).thenReturn(true);

        ProductRequest updateRequest = ProductRequest.builder()
                .sku("ANOTHER-EXISTING-SKU")
                .build();

        assertThatThrownBy(() -> productService.update(updateRequest, productId))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("SKU already exists: ANOTHER-EXISTING-SKU");

        verify(productRepository, never()).save(any(Product.class));
    }

    @Test
    @DisplayName("Chuyển sản phẩm sang danh mục khác hợp lệ thành công")
    void update_whenCategorySwitchedToValidCategory_shouldSucceed() {
        UUID productId = UUID.randomUUID();
        Product existing = Product.builder()
                .id(productId)
                .category(sampleCategory)
                .name("Cá Đổi Hệ")
                .variants(new ArrayList<>())
                .build();

        UUID newCategoryId = UUID.randomUUID();
        Category newCategory = Category.builder().id(newCategoryId).name("Cá Thủy Sinh VIP").build();

        when(productRepository.findById(productId)).thenReturn(Optional.of(existing));
        when(categoryRepository.findById(newCategoryId)).thenReturn(Optional.of(newCategory));
        when(productRepository.save(any(Product.class))).thenAnswer(invocation -> invocation.getArgument(0));

        ProductRequest updateRequest = ProductRequest.builder()
                .categoryId(newCategoryId)
                .build();

        ProductResponse response = productService.update(updateRequest, productId);

        assertThat(response.categoryId()).isEqualTo(newCategoryId);
        assertThat(response.categoryName()).isEqualTo("Cá Thủy Sinh VIP");
    }

    @Test
    @DisplayName("Xóa sản phẩm thành công khi ID tồn tại")
    void delete_whenIdExists_shouldDeleteSuccessfully() {
        UUID productId = UUID.randomUUID();
        Product product = Product.builder().id(productId).name("Cá Dĩa").build();
        when(productRepository.findById(productId)).thenReturn(Optional.of(product));

        String result = productService.delete(productId);

        assertThat(result).isEqualTo("Product deleted successfully");
        verify(productRepository, times(1)).delete(product);
    }

    @Test
    @DisplayName("Xóa sản phẩm ném EntityNotFoundException khi ID không tồn tại")
    void delete_whenIdNotFound_shouldThrowEntityNotFoundException() {
        UUID productId = UUID.randomUUID();
        when(productRepository.findById(productId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> productService.delete(productId))
                .isInstanceOf(EntityNotFoundException.class)
                .hasMessageContaining("Product not found with id: " + productId);

        verify(productRepository, never()).delete(any(Product.class));
    }
}
