package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.Product;
import com.petshop.entity.ProductRecommendation;
import com.petshop.service.ProductRecommendationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/recommendations")
public class ProductRecommendationController {

    @Autowired
    private ProductRecommendationService productRecommendationService;

    @GetMapping("/scenarios")
    public ResponseEntity<ApiResponse<List<ProductRecommendation>>> getAllScenarios() {
        List<ProductRecommendation> scenarios = productRecommendationService.getAllScenarios();
        return ResponseEntity.ok(ApiResponse.success(scenarios));
    }

    @GetMapping("/scenarios/enabled")
    public ResponseEntity<ApiResponse<List<ProductRecommendation>>> getEnabledScenarios() {
        List<ProductRecommendation> scenarios = productRecommendationService.getEnabledScenarios();
        return ResponseEntity.ok(ApiResponse.success(scenarios));
    }

    @GetMapping("/scenario/{scenario}")
    public ResponseEntity<ApiResponse<List<Product>>> getRecommendedByScenario(
            @PathVariable String scenario) {
        List<Product> products = productRecommendationService.getRecommendedProductsByScenario(scenario);
        return ResponseEntity.ok(ApiResponse.success(products));
    }

    @GetMapping("/product/{productId}/similar")
    public ResponseEntity<ApiResponse<List<Product>>> getSimilarProducts(
            @PathVariable Integer productId) {
        List<Product> products = productRecommendationService.getSimilarProducts(productId);
        return ResponseEntity.ok(ApiResponse.success(products));
    }

    @GetMapping("/product/{productId}/combination")
    public ResponseEntity<ApiResponse<List<Product>>> getCombinationRecommendations(
            @PathVariable Integer productId) {
        List<Product> products = productRecommendationService.getCombinationRecommendations(productId);
        return ResponseEntity.ok(ApiResponse.success(products));
    }

    @GetMapping("/user/{userId}/personalized")
    public ResponseEntity<ApiResponse<List<Product>>> getPersonalizedRecommendations(
            @PathVariable Integer userId) {
        List<Product> products = productRecommendationService.getPersonalizedRecommendations(userId);
        return ResponseEntity.ok(ApiResponse.success(products));
    }

    @GetMapping("/special-offers")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getSpecialOfferRecommendations() {
        List<Map<String, Object>> offers = productRecommendationService.getSpecialOfferRecommendations();
        return ResponseEntity.ok(ApiResponse.success(offers));
    }

    @PostMapping("/trigger")
    public ResponseEntity<ApiResponse<List<Product>>> triggerRecommendation(
            @RequestParam Integer userId,
            @RequestParam Integer productId,
            @RequestParam String action) {
        List<Product> products = productRecommendationService.triggerRecommendation(userId, productId, action);
        return ResponseEntity.ok(ApiResponse.success(products));
    }
}
