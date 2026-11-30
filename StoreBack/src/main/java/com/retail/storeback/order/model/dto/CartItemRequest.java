package com.retail.storeback.order.model.dto;

import lombok.Builder;

import java.util.UUID;

@Builder
public record CartItemRequest(
        UUID variantId,
        UUID productId,
        int quantity
) {
}
