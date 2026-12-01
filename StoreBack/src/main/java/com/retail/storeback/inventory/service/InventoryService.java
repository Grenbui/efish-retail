package com.retail.storeback.inventory.service;

import com.retail.storeback.inventory.model.dto.DeadLossRequest;
import com.retail.storeback.inventory.model.dto.InventoryLogResponse;
import com.retail.storeback.inventory.model.dto.InventoryStockResponse;
import com.retail.storeback.inventory.model.dto.MarketImportRequest;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public interface InventoryService {

    /**
     * Nhập hàng từ chợ sỉ theo biến thể sản phẩm, tăng tồn kho và tính lại giá vốn bình quân gia quyền.
     */
    InventoryStockResponse importFromMarket(MarketImportRequest request);

    /**
     * Ghi nhận hao hụt (DOA / chết bể), giảm tồn kho (chặn không cho âm kho).
     */
    InventoryStockResponse recordDeadLoss(DeadLossRequest request);

    /**
     * Deducts stock for an order item.
     * @param variantId UUID of product variant
     * @param quantity quantity to deduct
     * @return Current average cost snapshot (unitCostSnap) for the variant
     */
    BigDecimal deductStockForOrder(UUID variantId, int quantity);

    /**
     * Deducts stock for an order item with order reference.
     */
    BigDecimal deductStockForOrder(UUID variantId, int quantity, UUID orderId);

    /**
     * Restores stock when an order is cancelled.
     * @param variantId UUID of product variant
     * @param quantity quantity to return
     * @param orderId reference order ID
     */
    void returnStockForCancel(UUID variantId, int quantity, UUID orderId);

    /**
     * Tra cứu thông tin tồn kho và giá vốn của biến thể sản phẩm.
     */
    InventoryStockResponse getStock(UUID variantId);

    /**
     * Tra cứu lịch sử biến động kho của biến thể sản phẩm.
     */
    List<InventoryLogResponse> getLogsByVariantId(UUID variantId);
}
