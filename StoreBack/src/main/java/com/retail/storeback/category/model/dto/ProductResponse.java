package com.retail.storeback.category.model.dto;

import lombok.Builder;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Builder
public record ProductResponse(
        UUID productId,
        UUID categoryId,
        String categoryName,
        String productName,
        String productDescription,
        String imageUrl,
        boolean active,
        BigDecimal minPrice,
        BigDecimal maxPrice,
        List<ProductVariantResponse> variants,
        Instant createdAt,
        Instant updatedAt
) {
}
