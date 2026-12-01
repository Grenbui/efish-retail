package com.retail.storeback.category.service;

import com.retail.storeback.category.model.Product;
import com.retail.storeback.category.model.ProductVariant;
import com.retail.storeback.category.model.dto.ProductVariantRequest;
import com.retail.storeback.category.model.dto.ProductVariantResponse;
import com.retail.storeback.category.model.mapper.ProductVariantMapper;
import com.retail.storeback.category.repository.ProductRepository;
import com.retail.storeback.category.repository.ProductVariantRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ProductVariantService {

    private final ProductVariantRepository variantRepository;
    private final ProductRepository productRepository;
    private final ProductVariantMapper variantMapper;

    @Transactional(readOnly = true)
    public List<ProductVariantResponse> getVariantsByProduct(UUID productId) {
        if (!productRepository.existsById(productId)) {
            throw new EntityNotFoundException("Product not found with id: " + productId);
        }
        return variantRepository.findByProductId(productId).stream()
                .map(variantMapper::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProductVariantResponse getVariantById(UUID variantId) {
        ProductVariant variant = variantRepository.findById(variantId)
                .orElseThrow(() -> new EntityNotFoundException("Product variant not found with id: " + variantId));
        return variantMapper.toResponse(variant);
    }

    @Transactional
    public ProductVariantResponse addVariant(UUID productId, ProductVariantRequest request) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new EntityNotFoundException("Product not found with id: " + productId));

        if (request.sku() == null || request.sku().isBlank()) {
            throw new IllegalArgumentException("Variant SKU is required");
        }
        if (variantRepository.existsBySku(request.sku())) {
            throw new IllegalArgumentException("Product variant with SKU already exists: " + request.sku());
        }
        if (request.sellingPrice() == null) {
            throw new IllegalArgumentException("Variant selling price is required");
        }

        ProductVariant variant = variantMapper.toEntity(request);
        if (variant.getVariantName() == null || variant.getVariantName().isBlank()) {
            variant.setVariantName("Mặc định");
        }

        List<ProductVariant> existingVariants = variantRepository.findByProductId(productId);
        if (existingVariants.isEmpty()) {
            variant.setDefault(true);
        } else if (Boolean.TRUE.equals(request.isDefault())) {
            existingVariants.forEach(v -> v.setDefault(false));
            variantRepository.saveAll(existingVariants);
            variant.setDefault(true);
        }

        variant.setProduct(product);
        ProductVariant saved = variantRepository.save(variant);
        return variantMapper.toResponse(saved);
    }

    @Transactional
    public ProductVariantResponse updateVariant(UUID variantId, ProductVariantRequest request) {
        ProductVariant variant = variantRepository.findById(variantId)
                .orElseThrow(() -> new EntityNotFoundException("Product variant not found with id: " + variantId));

        if (request.sku() != null && !request.sku().equals(variant.getSku())) {
            if (variantRepository.existsBySku(request.sku())) {
                throw new IllegalArgumentException("Product variant with SKU already exists: " + request.sku());
            }
        }

        variantMapper.updateEntityFromRequest(request, variant);

        if (Boolean.TRUE.equals(request.isDefault()) && !variant.isDefault()) {
            List<ProductVariant> siblings = variantRepository.findByProductId(variant.getProduct().getId());
            siblings.forEach(v -> v.setDefault(v.getId().equals(variantId)));
            variantRepository.saveAll(siblings);
        }

        ProductVariant saved = variantRepository.save(variant);
        return variantMapper.toResponse(saved);
    }

    @Transactional
    public ProductVariantResponse setDefaultVariant(UUID variantId) {
        ProductVariant target = variantRepository.findById(variantId)
                .orElseThrow(() -> new EntityNotFoundException("Product variant not found with id: " + variantId));

        List<ProductVariant> siblings = variantRepository.findByProductId(target.getProduct().getId());
        siblings.forEach(v -> v.setDefault(v.getId().equals(variantId)));
        variantRepository.saveAll(siblings);

        target.setDefault(true);
        return variantMapper.toResponse(target);
    }

    @Transactional
    public String deleteVariant(UUID variantId) {
        ProductVariant variant = variantRepository.findById(variantId)
                .orElseThrow(() -> new EntityNotFoundException("Product variant not found with id: " + variantId));

        List<ProductVariant> siblings = variantRepository.findByProductId(variant.getProduct().getId());
        if (siblings.size() <= 1) {
            throw new IllegalArgumentException("Cannot delete the last remaining variant of a product");
        }

        boolean wasDefault = variant.isDefault();
        variantRepository.delete(variant);

        if (wasDefault) {
            siblings.stream()
                    .filter(v -> !v.getId().equals(variantId))
                    .findFirst()
                    .ifPresent(nextDefault -> {
                        nextDefault.setDefault(true);
                        variantRepository.save(nextDefault);
                    });
        }

        return "Product variant deleted successfully";
    }
}
