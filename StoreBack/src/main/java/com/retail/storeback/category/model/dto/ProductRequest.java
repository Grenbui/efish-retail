package com.retail.storeback.category.model.dto;

import lombok.Builder;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Builder
public record ProductRequest(
        UUID categoryId,
        String productName,
        String productDescription,
        String imageUrl,
        Boolean active,
        List<ProductVariantRequest> variants,
        // Legacy fallback fields used when variants list is omitted
        String sku,
        String sizeLabel,
        BigDecimal sellingPrice
) {
}
