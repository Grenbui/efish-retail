package com.retail.storeback.order.model.dto;

import lombok.Builder;

import java.math.BigDecimal;
import java.util.UUID;

@Builder
public record OrderItemResponse(
        UUID orderItemId,
        UUID productId,
        UUID variantId,
        String productNameSnap,
        String skuSnap,
        String variantNameSnap,
        int qty,
        BigDecimal unitPrice,
        BigDecimal subTotal,
        BigDecimal unitCostSnap
) {
}
