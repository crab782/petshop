package com.petshop.controller.erp;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.ProductCategory;
import com.petshop.service.erp.product.ProductCategoryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * 商品分类管理 Controller
 */
@RestController
@RequestMapping("/api/admin/erp/product-category")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "商品分类管理", description = "商品分类配置、层级管理")
public class ProductCategoryController {

    @Autowired
    private ProductCategoryService productCategoryService;

    /**
     * 分页查询商品分类列表
     */
    @GetMapping("/list")
    @Operation(summary = "分页查询商品分类列表", description = "支持按分类名称、上级分类 ID 筛选")
    public ApiResponse<Map<String, Object>> getList(
            @Parameter(description = "分类名称") @RequestParam(required = false) String categoryName,
            @Parameter(description = "上级分类 ID") @RequestParam(required = false) Long parentId,
            @Parameter(description = "状态：0-禁用，1-启用") @RequestParam(required = false) Integer status,
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") Integer pageNum,
            @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") Integer pageSize) {
        return productCategoryService.getProductCategoryPage(categoryName, parentId, status, pageNum, pageSize);
    }

    /**
     * 查询商品分类详情
     */
    @GetMapping("/{id}")
    @Operation(summary = "查询商品分类详情", description = "根据分类 ID 查询详细信息")
    public ApiResponse<ProductCategory> getDetail(
            @Parameter(description = "分类 ID") @PathVariable Long id) {
        return productCategoryService.getProductCategoryDetail(id);
    }

    /**
     * 创建商品分类
     */
    @PostMapping("/create")
    @Operation(summary = "创建商品分类", description = "新增商品分类")
    public ApiResponse<ProductCategory> create(
            @Parameter(description = "商品分类信息") @RequestBody ProductCategory productCategory) {
        return productCategoryService.createProductCategory(productCategory);
    }

    /**
     * 更新商品分类
     */
    @PutMapping("/update")
    @Operation(summary = "更新商品分类", description = "修改商品分类信息")
    public ApiResponse<ProductCategory> update(
            @Parameter(description = "商品分类信息") @RequestBody ProductCategory productCategory) {
        return productCategoryService.updateProductCategory(productCategory);
    }

    /**
     * 删除商品分类
     */
    @DeleteMapping("/{id}")
    @Operation(summary = "删除商品分类", description = "删除指定的商品分类")
    public ApiResponse<String> delete(
            @Parameter(description = "分类 ID") @PathVariable Long id) {
        return productCategoryService.deleteProductCategory(id);
    }

    /**
     * 查询分类树形结构
     */
    @GetMapping("/tree")
    @Operation(summary = "查询分类树形结构", description = "获取商品分类的树形层级结构")
    public ApiResponse<List<Map<String, Object>>> getCategoryTree() {
        return productCategoryService.getCategoryTree();
    }

    /**
     * 调整分类排序
     */
    @PutMapping("/{id}/sort")
    @Operation(summary = "调整分类排序", description = "调整商品分类的显示顺序")
    public ApiResponse<String> adjustSort(
            @Parameter(description = "分类 ID") @PathVariable Long id,
            @Parameter(description = "排序值") @RequestParam Integer sortOrder) {
        return productCategoryService.adjustCategorySort(id, sortOrder);
    }

    /**
     * 批量删除分类
     */
    @DeleteMapping("/batch")
    @Operation(summary = "批量删除分类", description = "批量删除商品分类")
    public ApiResponse<String> batchDelete(
            @Parameter(description = "分类 ID 列表") @RequestBody List<Long> ids) {
        return productCategoryService.batchDeleteCategories(ids);
    }

    /**
     * 查询所有启用状态的分类
     */
    @GetMapping("/active")
    @Operation(summary = "查询所有启用状态的分类", description = "获取所有启用状态的商品分类")
    public ApiResponse<List<ProductCategory>> getActiveCategories() {
        return productCategoryService.getActiveCategories();
    }
}
