package com.petshop.finance.controller;

import com.petshop.dto.ApiResponse;
import com.petshop.finance.entity.InsuranceProduct;
import com.petshop.finance.service.InsuranceProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 保险产品控制器
 * 提供保险产品的 API 接口
 */
@RestController
@RequestMapping("/api/finance/insurance/products")
public class InsuranceProductController {

    @Autowired
    private InsuranceProductService insuranceProductService;

    /**
     * 查询保险产品列表（支持分页和筛选）
     *
     * @param name              产品名称（模糊查询）
     * @param type              保险类型
     * @param status            产品状态
     * @param insuranceCompany  保险公司
     * @param page              页码（从0开始）
     * @param size              每页大小
     * @return 保险产品分页列表
     */
    @GetMapping
    public ResponseEntity<ApiResponse<Page<InsuranceProduct>>> getProducts(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String insuranceCompany,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            Pageable pageable = PageRequest.of(page, size);
            Page<InsuranceProduct> products = insuranceProductService.searchProducts(
                    name, type, status, insuranceCompany, pageable);
            return ResponseEntity.ok(ApiResponse.success(products));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("查询保险产品列表失败：" + e.getMessage()));
        }
    }

    /**
     * 查询保险产品详情
     *
     * @param id 产品ID
     * @return 保险产品详情
     */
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

    /**
     * 创建保险产品（管理员权限）
     *
     * @param product 保险产品信息
     * @return 创建后的保险产品
     */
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

    /**
     * 更新保险产品（管理员权限）
     *
     * @param id      产品ID
     * @param product 保险产品信息
     * @return 更新后的保险产品
     */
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

    /**
     * 删除保险产品（管理员权限）
     *
     * @param id 产品ID
     * @return 删除结果
     */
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

    /**
     * 启用保险产品（管理员权限）
     *
     * @param id 产品ID
     * @return 更新后的保险产品
     */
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

    /**
     * 禁用保险产品（管理员权限）
     *
     * @param id 产品ID
     * @return 更新后的保险产品
     */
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

    /**
     * 根据保险类型查询产品列表
     *
     * @param type 保险类型
     * @return 保险产品列表
     */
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

    /**
     * 根据状态查询产品列表
     *
     * @param status 产品状态
     * @return 保险产品列表
     */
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

    /**
     * 根据保险公司查询产品列表
     *
     * @param insuranceCompany 保险公司名称
     * @return 保险产品列表
     */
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
