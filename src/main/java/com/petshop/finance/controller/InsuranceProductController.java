package com.petshop.finance.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.finance.entity.InsuranceProduct;
import com.petshop.finance.service.InsuranceProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/finance/insurance/products")
public class InsuranceProductController {

    @Autowired
    private InsuranceProductService insuranceProductService;

    @GetMapping
    public ResponseEntity<ApiResponse<Page<InsuranceProduct>>> getProducts(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String insuranceCompany,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            Page<InsuranceProduct> products = insuranceProductService.searchProducts(
                    name, type, status, insuranceCompany, page, size);
            return ResponseEntity.ok(ApiResponse.success(products));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("查询保险产品列表失败：" + e.getMessage()));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<InsuranceProduct>> getProductById(@PathVariable Integer id) {
        try {
            InsuranceProduct product = insuranceProductService.findById(id);
            if (product == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "保险产品不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success(product));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("查询保险产品详情失败：" + e.getMessage()));
        }
    }

    @PostMapping
    public ResponseEntity<ApiResponse<InsuranceProduct>> createProduct(@RequestBody InsuranceProduct product) {
        try {
            InsuranceProduct createdProduct = insuranceProductService.create(product);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("保险产品创建成功", createdProduct));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("创建保险产品失败：" + e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<InsuranceProduct>> updateProduct(
            @PathVariable Integer id,
            @RequestBody InsuranceProduct product) {
        try {
            product.setId(id);
            InsuranceProduct updatedProduct = insuranceProductService.update(product);
            return ResponseEntity.ok(ApiResponse.success("保险产品更新成功", updatedProduct));
        } catch (RuntimeException e) {
            if (e.getMessage().contains("不存在")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, e.getMessage()));
            }
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("更新保险产品失败：" + e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("更新保险产品失败：" + e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Boolean>> deleteProduct(@PathVariable Integer id) {
        try {
            insuranceProductService.delete(id);
            return ResponseEntity.ok(ApiResponse.success(true, "保险产品删除成功"));
        } catch (RuntimeException e) {
            if (e.getMessage().contains("不存在")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, e.getMessage()));
            }
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("删除保险产品失败：" + e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("删除保险产品失败：" + e.getMessage()));
        }
    }

    @PutMapping("/{id}/enable")
    public ResponseEntity<ApiResponse<InsuranceProduct>> enableProduct(@PathVariable Integer id) {
        try {
            InsuranceProduct product = insuranceProductService.enableProduct(id);
            return ResponseEntity.ok(ApiResponse.success("保险产品已启用", product));
        } catch (RuntimeException e) {
            if (e.getMessage().contains("不存在")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, e.getMessage()));
            }
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("启用保险产品失败：" + e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("启用保险产品失败：" + e.getMessage()));
        }
    }

    @PutMapping("/{id}/disable")
    public ResponseEntity<ApiResponse<InsuranceProduct>> disableProduct(@PathVariable Integer id) {
        try {
            InsuranceProduct product = insuranceProductService.disableProduct(id);
            return ResponseEntity.ok(ApiResponse.success("保险产品已禁用", product));
        } catch (RuntimeException e) {
            if (e.getMessage().contains("不存在")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, e.getMessage()));
            }
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("禁用保险产品失败：" + e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("禁用保险产品失败：" + e.getMessage()));
        }
    }

    @GetMapping("/type/{type}")
    public ResponseEntity<ApiResponse<List<InsuranceProduct>>> getProductsByType(@PathVariable String type) {
        try {
            List<InsuranceProduct> products = insuranceProductService.findByType(type);
            return ResponseEntity.ok(ApiResponse.success(products));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("查询保险产品列表失败：" + e.getMessage()));
        }
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<ApiResponse<List<InsuranceProduct>>> getProductsByStatus(@PathVariable String status) {
        try {
            List<InsuranceProduct> products = insuranceProductService.findByStatus(status);
            return ResponseEntity.ok(ApiResponse.success(products));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("查询保险产品列表失败：" + e.getMessage()));
        }
    }

    @GetMapping("/company/{insuranceCompany}")
    public ResponseEntity<ApiResponse<List<InsuranceProduct>>> getProductsByCompany(
            @PathVariable String insuranceCompany) {
        try {
            List<InsuranceProduct> products = insuranceProductService.findByInsuranceCompany(insuranceCompany);
            return ResponseEntity.ok(ApiResponse.success(products));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("查询保险产品列表失败：" + e.getMessage()));
        }
    }
}
