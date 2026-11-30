package com.retail.storeback.category.controller;

import com.retail.storeback.category.model.dto.ProductVariantRequest;
import com.retail.storeback.category.model.dto.ProductVariantResponse;
import com.retail.storeback.category.service.ProductVariantService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ProductVariantController {

    private final ProductVariantService variantService;

    @GetMapping("/products/{productId}/variants")
    public ResponseEntity<List<ProductVariantResponse>> getVariantsByProduct(@PathVariable UUID productId) {
        return ResponseEntity.ok(variantService.getVariantsByProduct(productId));
    }

    @GetMapping("/variant/{variantId}")
    public ResponseEntity<ProductVariantResponse> getVariantById(@PathVariable UUID variantId) {
        return ResponseEntity.ok(variantService.getVariantById(variantId));
    }

    @PostMapping("/products/{productId}/variants")
    public ResponseEntity<ProductVariantResponse> addVariant(
            @PathVariable UUID productId,
            @RequestBody ProductVariantRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(variantService.addVariant(productId, request));
    }

    @PatchMapping("/variant/{variantId}")
    public ResponseEntity<ProductVariantResponse> updateVariant(
            @PathVariable UUID variantId,
            @RequestBody ProductVariantRequest request) {
        return ResponseEntity.ok(variantService.updateVariant(variantId, request));
    }

    @PatchMapping("/variant/{variantId}/default")
    public ResponseEntity<ProductVariantResponse> setDefaultVariant(@PathVariable UUID variantId) {
        return ResponseEntity.ok(variantService.setDefaultVariant(variantId));
    }

    @DeleteMapping("/variant/{variantId}")
    public ResponseEntity<String> deleteVariant(@PathVariable UUID variantId) {
        return ResponseEntity.ok(variantService.deleteVariant(variantId));
    }
}
