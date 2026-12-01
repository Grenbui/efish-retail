package com.retail.storeback.category.model.dto;

import lombok.Builder;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Builder
public record ProductVariantResponse(
        UUID variantId,
        UUID productId,
        String sku,
        String variantGroup,
        String variantName,
        BigDecimal sellingPrice,
        String imageUrl,
        boolean isDefault,
        boolean active,
        Instant createdAt,
        Instant updatedAt
) {
}
