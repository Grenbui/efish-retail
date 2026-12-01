package com.retail.storeback.inventory.service;

import com.retail.storeback.category.repository.ProductVariantRepository;
import com.retail.storeback.inventory.model.InventoryChangeType;
import com.retail.storeback.inventory.model.InventoryLog;
import com.retail.storeback.inventory.model.InventoryStock;
import com.retail.storeback.inventory.model.dto.DeadLossRequest;
import com.retail.storeback.inventory.model.dto.InventoryLogResponse;
import com.retail.storeback.inventory.model.dto.InventoryStockResponse;
import com.retail.storeback.inventory.model.dto.MarketImportRequest;
import com.retail.storeback.inventory.model.mapper.InventoryMapper;
import com.retail.storeback.inventory.repository.InventoryLogRepository;
import com.retail.storeback.inventory.repository.InventoryStockRepository;
import com.retail.storeback.utils.handleExceptions.InsufficientStockException;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class InventoryServiceImpl implements InventoryService {

    private final InventoryStockRepository stockRepository;
    private final InventoryLogRepository logRepository;
    private final ProductVariantRepository productVariantRepository;
    private final InventoryMapper inventoryMapper;

    @Override
    @Transactional
    public InventoryStockResponse importFromMarket(MarketImportRequest request) {
        log.info("Importing stock from market for variant: {}, qty: {}, unitCost: {}",
                request.variantId(), request.quantity(), request.unitCost());

        if (!productVariantRepository.existsById(request.variantId())) {
            throw new EntityNotFoundException("Product variant not found with id: " + request.variantId());
        }

        InventoryStock stock = stockRepository.findById(request.variantId())
                .orElseGet(() -> InventoryStock.builder()
                        .variantId(request.variantId())
                        .availableQty(0)
                        .avgCost(BigDecimal.ZERO)
                        .build());

        int currentQty = stock.getAvailableQty();
        BigDecimal currentAvgCost = stock.getAvgCost() != null ? stock.getAvgCost() : BigDecimal.ZERO;
        int importQty = request.quantity();
        BigDecimal importCost = request.unitCost();

        BigDecimal newAvgCost;
        if (currentQty <= 0) {
            newAvgCost = importCost.setScale(2, RoundingMode.HALF_UP);
        } else {
            BigDecimal currentValue = currentAvgCost.multiply(BigDecimal.valueOf(currentQty));
            BigDecimal importValue = importCost.multiply(BigDecimal.valueOf(importQty));
            int newTotalQty = currentQty + importQty;
            newAvgCost = currentValue.add(importValue)
                    .divide(BigDecimal.valueOf(newTotalQty), 2, RoundingMode.HALF_UP);
        }

        stock.setAvailableQty(currentQty + importQty);
        stock.setAvgCost(newAvgCost);
        InventoryStock savedStock = stockRepository.save(stock);

        InventoryLog inventoryLog = InventoryLog.builder()
                .variantId(request.variantId())
                .changeType(InventoryChangeType.IMPORT_MARKET)
                .qtyChange(importQty)
                .unitCost(importCost.setScale(2, RoundingMode.HALF_UP))
                .sourceName(request.sourceName())
                .evidenceUrls(request.evidenceUrls())
                .note(request.note())
                .build();
        logRepository.save(inventoryLog);

        return inventoryMapper.toStockResponse(savedStock);
    }

    @Override
    @Transactional
    public InventoryStockResponse recordDeadLoss(DeadLossRequest request) {
        log.info("Recording dead loss for variant: {}, qty: {}", request.variantId(), request.quantity());

        if (!productVariantRepository.existsById(request.variantId())) {
            throw new EntityNotFoundException("Product variant not found with id: " + request.variantId());
        }

        InventoryStock stock = stockRepository.findById(request.variantId())
                .orElseThrow(() -> new InsufficientStockException("Sản phẩm chưa có tồn kho để ghi nhận hao hụt"));

        if (stock.getAvailableQty() < request.quantity()) {
            throw new InsufficientStockException("Tồn kho không đủ để ghi nhận hao hụt cá chết. Hiện có: "
                    + stock.getAvailableQty() + ", yêu cầu giảm: " + request.quantity());
        }

        stock.setAvailableQty(stock.getAvailableQty() - request.quantity());
        InventoryStock savedStock = stockRepository.save(stock);

        InventoryLog inventoryLog = InventoryLog.builder()
                .variantId(request.variantId())
                .changeType(InventoryChangeType.DEAD_LOSS)
                .qtyChange(-request.quantity())
                .unitCost(stock.getAvgCost())
                .evidenceUrls(request.evidenceUrls())
                .note(request.note())
                .build();
        logRepository.save(inventoryLog);

        return inventoryMapper.toStockResponse(savedStock);
    }

    @Override
    @Transactional
    public BigDecimal deductStockForOrder(UUID variantId, int quantity) {
        return deductStockForOrder(variantId, quantity, null);
    }

    @Override
    @Transactional
    public BigDecimal deductStockForOrder(UUID variantId, int quantity, UUID orderId) {
        log.info("Deducting stock for variant: {}, qty: {}, orderId: {}", variantId, quantity, orderId);

        InventoryStock stock = stockRepository.findById(variantId)
                .orElseThrow(() -> new InsufficientStockException("Tồn kho không đủ để đáp ứng"));

        if (stock.getAvailableQty() < quantity) {
            throw new InsufficientStockException("Tồn kho không đủ để đáp ứng");
        }

        stock.setAvailableQty(stock.getAvailableQty() - quantity);
        stockRepository.save(stock);

        InventoryLog inventoryLog = InventoryLog.builder()
                .variantId(variantId)
                .changeType(InventoryChangeType.SELL_ORDER)
                .qtyChange(-quantity)
                .unitCost(stock.getAvgCost())
                .referenceId(orderId)
                .build();
        logRepository.save(inventoryLog);

        return stock.getAvgCost();
    }

    @Override
    @Transactional
    public void returnStockForCancel(UUID variantId, int quantity, UUID orderId) {
        log.info("Returning stock for variant: {}, qty: {}, orderId: {}", variantId, quantity, orderId);

        InventoryStock stock = stockRepository.findById(variantId)
                .orElseGet(() -> InventoryStock.builder()
                        .variantId(variantId)
                        .availableQty(0)
                        .avgCost(BigDecimal.ZERO)
                        .build());

        stock.setAvailableQty(stock.getAvailableQty() + quantity);
        stockRepository.save(stock);

        InventoryLog inventoryLog = InventoryLog.builder()
                .variantId(variantId)
                .changeType(InventoryChangeType.CANCEL_RETURN)
                .qtyChange(quantity)
                .referenceId(orderId)
                .build();
        logRepository.save(inventoryLog);
    }

    @Override
    @Transactional(readOnly = true)
    public InventoryStockResponse getStock(UUID variantId) {
        InventoryStock stock = stockRepository.findById(variantId)
                .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy thông tin tồn kho cho biến thể: " + variantId));
        return inventoryMapper.toStockResponse(stock);
    }

    @Override
    @Transactional(readOnly = true)
    public List<InventoryLogResponse> getLogsByVariantId(UUID variantId) {
        List<InventoryLog> logs = logRepository.findByVariantIdOrderByCreatedAtDesc(variantId);
        return inventoryMapper.toLogResponseList(logs);
    }
}
