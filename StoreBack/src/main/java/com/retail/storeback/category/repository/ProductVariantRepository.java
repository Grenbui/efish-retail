package com.retail.storeback.category.repository;

import com.retail.storeback.category.model.ProductVariant;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ProductVariantRepository extends JpaRepository<ProductVariant, UUID> {
    Optional<ProductVariant> findBySku(String sku);
    boolean existsBySku(String sku);
    List<ProductVariant> findByProductId(UUID productId);
    List<ProductVariant> findByProductIdAndActiveTrue(UUID productId);
    Optional<ProductVariant> findByProductIdAndIsDefaultTrue(UUID productId);
}
