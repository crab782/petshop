package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.Product;
import com.petshop.service.ProductExpiryService;
import com.petshop.service.PurchaseLimitService;
import com.petshop.service.ProductSizeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/products/business")
public class ProductBusinessController {

    @Autowired
    private ProductExpiryService productExpiryService;

    @Autowired
    private PurchaseLimitService purchaseLimitService;

    @Autowired
    private ProductSizeService productSizeService;

    @GetMapping("/expiry/near")
    public ResponseEntity<ApiResponse<List<Product>>> getNearExpiryProducts(
            @RequestParam(required = false) Integer merchantId) {
        List<Product> products = productExpiryService.getNearExpiryProducts(merchantId);
        return ResponseEntity.ok(ApiResponse.success(products));
    }

    @GetMapping("/expiry/check/{productId}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> checkExpiry(
            @PathVariable Integer productId) {
        Map<String, Object> result = new HashMap<>();
        boolean isExpired = productExpiryService.isExpired(productId);
        result.put("productId", productId);
        result.put("isExpired", isExpired);
        result.put("checkTime", LocalDate.now());
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    @GetMapping("/expiry/expiring-soon")
    public ResponseEntity<ApiResponse<List<Product>>> getExpiringSoonProducts(
            @RequestParam(defaultValue = "30") int days) {
        List<Product> products = productExpiryService.getExpiringSoonProducts(days);
        return ResponseEntity.ok(ApiResponse.success(products));
    }

    @PostMapping("/expiry/update-status")
    public ResponseEntity<ApiResponse<String>> updateExpiryStatus() {
        productExpiryService.batchUpdateNearExpiryStatus();
        return ResponseEntity.ok(ApiResponse.success("效期状态已更新"));
    }

    @GetMapping("/limit/check")
    public ResponseEntity<ApiResponse<Map<String, Object>>> checkPurchaseLimit(
            @RequestParam Integer userId,
            @RequestParam Integer productId,
            @RequestParam int quantity) {
        Product product = new Product(); // 需要从 service 获取
        Integer purchaseLimit = product.getPurchaseLimit();
        
        boolean allowed = purchaseLimitService.checkPurchaseLimit(userId, productId, quantity, purchaseLimit);
        int available = purchaseLimitService.getAvailableQuantity(userId, productId, purchaseLimit);
        
        Map<String, Object> result = new HashMap<>();
        result.put("allowed", allowed);
        result.put("availableQuantity", available);
        result.put("purchaseLimit", purchaseLimit);
        
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    @GetMapping("/limit/region/check")
    public ResponseEntity<ApiResponse<Map<String, Object>>> checkRegionRestriction(
            @RequestParam Integer productId,
            @RequestParam String region) {
        boolean canShip = purchaseLimitService.checkRegionRestriction(productId, region);
        List<String> restrictedRegions = purchaseLimitService.getRestrictedRegions(productId);
        
        Map<String, Object> result = new HashMap<>();
        result.put("canShip", canShip);
        result.put("restrictedRegions", restrictedRegions);
        
        if (!canShip) {
            result.put("message", "该地区不支持配送");
        }
        
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    @GetMapping("/size/available")
    public ResponseEntity<ApiResponse<List<String>>> getAvailableSizes(
            @RequestParam Integer productId) {
        List<String> sizes = productSizeService.getAvailableSizes(productId);
        return ResponseEntity.ok(ApiResponse.success(sizes));
    }

    @GetMapping("/size/stock")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getSizeStock(
            @RequestParam Integer productId,
            @RequestParam String size) {
        Integer stock = productSizeService.getSizeStock(productId, size);
        boolean sufficient = productSizeService.isSizeStockSufficient(productId, size, 1);
        
        Map<String, Object> result = new HashMap<>();
        result.put("size", size);
        result.put("stock", stock);
        result.put("sufficient", sufficient);
        
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    @PostMapping("/size/validate")
    public ResponseEntity<ApiResponse<Map<String, Object>>> validateSize(
            @RequestParam Integer productId,
            @RequestParam String size,
            @RequestParam(required = false, defaultValue = "1") int quantity) {
        Product product = new Product();
        boolean valid = productSizeService.validateSizeSelection(product.getSizeOptions(), size);
        boolean stockSufficient = productSizeService.isSizeStockSufficient(productId, size, quantity);
        
        Map<String, Object> result = new HashMap<>();
        result.put("valid", valid);
        result.put("stockSufficient", stockSufficient);
        result.put("canPurchase", valid && stockSufficient);
        
        return ResponseEntity.ok(ApiResponse.success(result));
    }
}
