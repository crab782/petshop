package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.Product;
import com.petshop.entity.Review;
import com.petshop.service.ProductService;
import com.petshop.service.ReviewService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    @Autowired
    private ProductService productService;

    @Autowired
    private ReviewService reviewService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<Product>>> getProducts(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice,
            @RequestParam(required = false) Integer minStock,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Integer categoryId,
            @RequestParam(required = false) Integer subCategoryId,
            @RequestParam(required = false) Integer petTypeId,
            @RequestParam(required = false) String petType,
            @RequestParam(required = false) String petBreed,
            @RequestParam(required = false) String coatColor,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String tradeMode,
            @RequestParam(required = false) String deliveryMethod,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int pageSize) {
        List<Product> products = productService.searchProductsWithFilters(
                name, minPrice, maxPrice, minStock, status, categoryId, subCategoryId, 
                petTypeId, petType, tradeMode, deliveryMethod, page, pageSize);
        return ResponseEntity.ok(ApiResponse.success("Product not found", products));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Product>> getProductById(@PathVariable Integer id) {
        Product product = productService.findById(id);
        if (product == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404));
        }
        return ResponseEntity.ok(ApiResponse.success(product));
    }

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<Product>>> searchProducts(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Integer merchantId,
            @RequestParam(required = false) String petType,
            @RequestParam(required = false) String petBreed,
            @RequestParam(required = false) String sortBy,
            @RequestParam(required = false) String sortOrder,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int pageSize) {
        List<Product> products = productService.searchProducts(
                keyword, merchantId, sortBy, sortOrder, page, pageSize);
        return ResponseEntity.ok(ApiResponse.success(products));
    }

    @GetMapping("/{id}/reviews")
    public ResponseEntity<ApiResponse<List<Review>>> getProductReviews(
            @PathVariable Integer id,
            @RequestParam(required = false) Integer rating,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int pageSize) {
        return ResponseEntity.ok(ApiResponse.success(List.of()));
    }
}