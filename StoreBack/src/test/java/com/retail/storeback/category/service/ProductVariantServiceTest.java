package com.retail.storeback.category.service;

import com.retail.storeback.category.model.Product;
import com.retail.storeback.category.model.ProductVariant;
import com.retail.storeback.category.model.dto.ProductVariantRequest;
import com.retail.storeback.category.model.dto.ProductVariantResponse;
import com.retail.storeback.category.model.mapper.ProductVariantMapper;
import com.retail.storeback.category.model.mapper.ProductVariantMapperImpl;
import com.retail.storeback.category.repository.ProductRepository;
import com.retail.storeback.category.repository.ProductVariantRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProductVariantServiceTest {

    @Mock
    private ProductVariantRepository variantRepository;

    @Mock
    private ProductRepository productRepository;

    private final ProductVariantMapper variantMapper = new ProductVariantMapperImpl();

    private ProductVariantService variantService;

    @BeforeEach
    void setUp() {
        variantService = new ProductVariantService(variantRepository, productRepository, variantMapper);
    }

    @Test
    @DisplayName("Thêm biến thể mới cho sản phẩm thành công")
    void addVariant_whenValid_shouldCreateVariant() {
        UUID productId = UUID.randomUUID();
        Product product = Product.builder().id(productId).name("Cám Tetra").build();
        ProductVariant existingDefault = ProductVariant.builder()
                .id(UUID.randomUUID())
                .product(product)
                .sku("FOOD-50G")
                .variantGroup("Trọng lượng")
                .variantName("Hũ 50g")
                .sellingPrice(new BigDecimal("50000.00"))
                .isDefault(true)
                .build();

        when(productRepository.findById(productId)).thenReturn(Optional.of(product));
        when(variantRepository.existsBySku("FOOD-100G")).thenReturn(false);
        when(variantRepository.findByProductId(productId)).thenReturn(List.of(existingDefault));
        when(variantRepository.save(any(ProductVariant.class))).thenAnswer(inv -> {
            ProductVariant v = inv.getArgument(0);
            v.setId(UUID.randomUUID());
            return v;
        });

        ProductVariantRequest request = ProductVariantRequest.builder()
                .sku("FOOD-100G")
                .variantGroup("Trọng lượng")
                .variantName("Hũ 100g")
                .sellingPrice(new BigDecimal("90000.00"))
                .isDefault(false)
                .build();

        ProductVariantResponse response = variantService.addVariant(productId, request);

        assertThat(response.sku()).isEqualTo("FOOD-100G");
        assertThat(response.variantGroup()).isEqualTo("Trọng lượng");
        assertThat(response.variantName()).isEqualTo("Hũ 100g");
        assertThat(response.isDefault()).isFalse();
    }

    @Test
    @DisplayName("Không cho phép xóa biến thể cuối cùng của sản phẩm")
    void deleteVariant_whenLastRemaining_shouldThrowIllegalArgumentException() {
        UUID productId = UUID.randomUUID();
        UUID variantId = UUID.randomUUID();
        Product product = Product.builder().id(productId).name("Đèn LED").build();
        ProductVariant onlyVariant = ProductVariant.builder()
                .id(variantId)
                .product(product)
                .sku("ACC-LED-30")
                .variantName("30cm")
                .isDefault(true)
                .build();

        when(variantRepository.findById(variantId)).thenReturn(Optional.of(onlyVariant));
        when(variantRepository.findByProductId(productId)).thenReturn(List.of(onlyVariant));

        assertThatThrownBy(() -> variantService.deleteVariant(variantId))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("Cannot delete the last remaining variant");

        verify(variantRepository, never()).delete(any(ProductVariant.class));
    }
}
