package com.retail.storeback.category.service;

import com.retail.storeback.category.model.Category;
import com.retail.storeback.category.model.Product;
import com.retail.storeback.category.model.ProductVariant;
import com.retail.storeback.category.model.dto.ProductRequest;
import com.retail.storeback.category.model.dto.ProductResponse;
import com.retail.storeback.category.model.dto.ProductVariantRequest;
import com.retail.storeback.category.model.mapper.ProductMapper;
import com.retail.storeback.category.model.mapper.ProductVariantMapper;
import com.retail.storeback.category.repository.CategoryRepository;
import com.retail.storeback.category.repository.ProductRepository;
import com.retail.storeback.category.repository.ProductVariantRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final ProductVariantRepository productVariantRepository;
    private final CategoryRepository categoryRepository;
    private final ProductMapper productMapper;
    private final ProductVariantMapper productVariantMapper;

    @Transactional(readOnly = true)
    public ProductResponse getProductById(UUID id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Product not found with id: " + id));

        return productMapper.toResponse(product);
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> getAllProducts() {
        return productRepository.findAll().stream()
                .map(productMapper::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> getProductsByCategory(UUID categoryId) {
        return productRepository.findByCategoryId(categoryId).stream()
                .map(productMapper::toResponse)
                .toList();
    }

    @Transactional
    public ProductResponse create(ProductRequest productRequest) {
        List<ProductVariantRequest> variantRequests = resolveVariantRequests(productRequest);
        validateVariantSkusOnCreate(variantRequests);

        Category category = categoryRepository.findById(productRequest.categoryId())
                .orElseThrow(() -> new EntityNotFoundException("Category not found with id: " + productRequest.categoryId()));

        Product product = productMapper.toEntity(productRequest);
        product.setCategory(category);

        attachVariantsOnCreate(product, variantRequests);
        syncLegacyFieldsFromDefaultVariant(product);

        Product savedProduct = productRepository.save(product);
        return productMapper.toResponse(savedProduct);
    }

    @Transactional
    public ProductResponse update(ProductRequest productRequest, UUID id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Product not found with id: " + id));

        if (productRequest.categoryId() != null &&
                (product.getCategory() == null || !productRequest.categoryId().equals(product.getCategory().getId()))) {
            Category category = categoryRepository.findById(productRequest.categoryId())
                    .orElseThrow(() -> new EntityNotFoundException("Category not found with id: " + productRequest.categoryId()));
            product.setCategory(category);
        }

        productMapper.updateEntityFromRequest(productRequest, product);

        if (productRequest.variants() != null && !productRequest.variants().isEmpty()) {
            upsertVariants(product, productRequest.variants());
        } else if (hasLegacyVariantFields(productRequest)) {
            updateDefaultVariantFromLegacyFields(product, productRequest);
        }

        syncLegacyFieldsFromDefaultVariant(product);

        Product updatedProduct = productRepository.save(product);
        return productMapper.toResponse(updatedProduct);
    }

    @Transactional
    public String delete(UUID id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Product not found with id: " + id));

        productRepository.delete(product);

        return "Product deleted successfully";
    }

    private List<ProductVariantRequest> resolveVariantRequests(ProductRequest request) {
        if (request.variants() != null && !request.variants().isEmpty()) {
            return request.variants();
        }
        if (request.sku() == null || request.sku().isBlank() || request.sellingPrice() == null) {
            throw new IllegalArgumentException("Product must have at least one variant with SKU and selling price");
        }
        boolean hasSizeLabel = request.sizeLabel() != null && !request.sizeLabel().isBlank();
        return List.of(ProductVariantRequest.builder()
                .sku(request.sku())
                .variantGroup(hasSizeLabel ? "Kích cỡ" : "Mặc định")
                .variantName(hasSizeLabel ? request.sizeLabel() : "Mặc định")
                .sellingPrice(request.sellingPrice())
                .imageUrl(request.imageUrl())
                .isDefault(true)
                .active(request.active() == null || request.active())
                .build());
    }

    private void validateVariantSkusOnCreate(List<ProductVariantRequest> variantRequests) {
        Set<String> seenSkus = new HashSet<>();
        for (ProductVariantRequest vr : variantRequests) {
            if (vr.sku() == null || vr.sku().isBlank()) {
                throw new IllegalArgumentException("Variant SKU is required");
            }
            if (!seenSkus.add(vr.sku())) {
                throw new IllegalArgumentException("Duplicate SKU in request: " + vr.sku());
            }
            if (productVariantRepository.existsBySku(vr.sku())) {
                throw new IllegalArgumentException("Product variant with SKU already exists: " + vr.sku());
            }
        }
    }

    private void attachVariantsOnCreate(Product product, List<ProductVariantRequest> variantRequests) {
        long defaultCount = variantRequests.stream()
                .filter(v -> Boolean.TRUE.equals(v.isDefault()))
                .count();
        if (defaultCount > 1) {
            throw new IllegalArgumentException("Only one variant can be marked as default");
        }

        for (int i = 0; i < variantRequests.size(); i++) {
            ProductVariantRequest vr = variantRequests.get(i);
            ProductVariant variant = productVariantMapper.toEntity(vr);
            if (defaultCount == 0 && i == 0) {
                variant.setDefault(true);
            }
            if (variant.getVariantName() == null || variant.getVariantName().isBlank()) {
                variant.setVariantName("Mặc định");
            }
            product.addVariant(variant);
        }
    }

    private void upsertVariants(Product product, List<ProductVariantRequest> variantRequests) {
        for (ProductVariantRequest vr : variantRequests) {
            if (vr.variantId() != null) {
                ProductVariant existing = product.getVariants().stream()
                        .filter(v -> v.getId().equals(vr.variantId()))
                        .findFirst()
                        .orElseThrow(() -> new EntityNotFoundException("Variant not found with id: " + vr.variantId()));
                if (vr.sku() != null && !vr.sku().equals(existing.getSku())
                        && productVariantRepository.existsBySku(vr.sku())) {
                    throw new IllegalArgumentException("Product variant with SKU already exists: " + vr.sku());
                }
                productVariantMapper.updateEntityFromRequest(vr, existing);
            } else {
                if (vr.sku() != null && productVariantRepository.existsBySku(vr.sku())) {
                    throw new IllegalArgumentException("Product variant with SKU already exists: " + vr.sku());
                }
                ProductVariant created = productVariantMapper.toEntity(vr);
                if (product.getVariants().isEmpty()) {
                    created.setDefault(true);
                }
                product.addVariant(created);
            }
        }
    }

    private boolean hasLegacyVariantFields(ProductRequest request) {
        return request.sku() != null || request.sizeLabel() != null || request.sellingPrice() != null;
    }

    private void updateDefaultVariantFromLegacyFields(Product product, ProductRequest request) {
        ProductVariant defaultVariant = product.getDefaultVariant();
        if (defaultVariant == null) {
            return;
        }
        if (request.sku() != null && !request.sku().equals(defaultVariant.getSku())) {
            if (productVariantRepository.existsBySku(request.sku())) {
                throw new IllegalArgumentException("Product variant with SKU already exists: " + request.sku());
            }
            defaultVariant.setSku(request.sku());
        }
        if (request.sizeLabel() != null) {
            defaultVariant.setVariantName(request.sizeLabel());
        }
        if (request.sellingPrice() != null) {
            defaultVariant.setSellingPrice(request.sellingPrice());
        }
    }

    private void syncLegacyFieldsFromDefaultVariant(Product product) {
        ProductVariant defaultVariant = product.getDefaultVariant();
        if (defaultVariant != null) {
            product.setSku(defaultVariant.getSku());
            product.setSizeLabel(defaultVariant.getVariantName());
            product.setSellingPrice(defaultVariant.getSellingPrice());
        }
    }
}
