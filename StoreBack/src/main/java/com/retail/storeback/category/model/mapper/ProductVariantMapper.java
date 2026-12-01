package com.retail.storeback.category.model.mapper;

import com.retail.storeback.category.model.ProductVariant;
import com.retail.storeback.category.model.dto.ProductVariantRequest;
import com.retail.storeback.category.model.dto.ProductVariantResponse;
import org.mapstruct.*;

@Mapper(componentModel = "spring")
public interface ProductVariantMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "product", ignore = true)
    @Mapping(target = "isDefault", expression = "java(request.isDefault() != null && request.isDefault())")
    @Mapping(target = "active", expression = "java(request.active() == null || request.active())")
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    ProductVariant toEntity(ProductVariantRequest request);

    @Mapping(source = "id", target = "variantId")
    @Mapping(source = "product.id", target = "productId")
    @Mapping(source = "default", target = "isDefault")
    ProductVariantResponse toResponse(ProductVariant variant);

    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "product", ignore = true)
    @Mapping(target = "default", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    void updateEntityFromRequest(ProductVariantRequest request, @MappingTarget ProductVariant entity);
}
