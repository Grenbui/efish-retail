package com.retail.storeback.category.model.dto;

import lombok.Builder;

import java.math.BigDecimal;
import java.util.UUID;

@Builder
public record ProductVariantRequest(
        UUID variantId,
        String sku,
        String variantGroup,
        String variantName,
        BigDecimal sellingPrice,
        String imageUrl,
        Boolean isDefault,
        Boolean active
) {
}
