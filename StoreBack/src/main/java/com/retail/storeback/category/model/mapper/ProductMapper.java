package com.retail.storeback.category.model.mapper;

import com.retail.storeback.category.model.Category;
import com.retail.storeback.category.model.Product;
import com.retail.storeback.category.model.ProductVariant;
import com.retail.storeback.category.model.dto.ProductRequest;
import com.retail.storeback.category.model.dto.ProductResponse;
import org.mapstruct.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Objects;
import java.util.UUID;

@Mapper(
        componentModel = "spring",
        uses = ProductVariantMapper.class,
        injectionStrategy = InjectionStrategy.CONSTRUCTOR
)
public interface ProductMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(source = "productName", target = "name")
    @Mapping(source = "productDescription", target = "description")
    @Mapping(source = "categoryId", target = "category")
    @Mapping(target = "variants", ignore = true)
    @Mapping(target = "active", expression = "java(productRequest.active() == null || productRequest.active())")
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    Product toEntity(ProductRequest productRequest);

    @Mapping(source = "id", target = "productId")
    @Mapping(source = "category.id", target = "categoryId")
    @Mapping(source = "category.name", target = "categoryName")
    @Mapping(source = "name", target = "productName")
    @Mapping(source = "description", target = "productDescription")
    @Mapping(target = "minPrice", expression = "java(resolveMinPrice(product))")
    @Mapping(target = "maxPrice", expression = "java(resolveMaxPrice(product))")
    ProductResponse toResponse(Product product);

    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    @Mapping(target = "id", ignore = true)
    @Mapping(source = "productName", target = "name")
    @Mapping(source = "productDescription", target = "description")
    @Mapping(target = "category", ignore = true)
    @Mapping(target = "variants", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    void updateEntityFromRequest(ProductRequest request, @MappingTarget Product entity);

    default Category map(UUID categoryId) {
        if (categoryId == null) {
            return null;
        }
        Category category = new Category();
        category.setId(categoryId);
        return category;
    }

    default BigDecimal resolveMinPrice(Product product) {
        List<BigDecimal> prices = extractVariantPrices(product);
        if (prices.isEmpty()) {
            return product.getSellingPrice();
        }
        return prices.stream().min(BigDecimal::compareTo).orElse(null);
    }

    default BigDecimal resolveMaxPrice(Product product) {
        List<BigDecimal> prices = extractVariantPrices(product);
        if (prices.isEmpty()) {
            return product.getSellingPrice();
        }
        return prices.stream().max(BigDecimal::compareTo).orElse(null);
    }

    private List<BigDecimal> extractVariantPrices(Product product) {
        if (product.getVariants() == null || product.getVariants().isEmpty()) {
            return List.of();
        }
        List<BigDecimal> activePrices = product.getVariants().stream()
                .filter(ProductVariant::isActive)
                .map(ProductVariant::getSellingPrice)
                .filter(Objects::nonNull)
                .toList();
        if (!activePrices.isEmpty()) {
            return activePrices;
        }
        return product.getVariants().stream()
                .map(ProductVariant::getSellingPrice)
                .filter(Objects::nonNull)
                .toList();
    }
}
