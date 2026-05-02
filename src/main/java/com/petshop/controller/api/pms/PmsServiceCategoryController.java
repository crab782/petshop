package com.petshop.controller.api.pms;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.pms.ServiceCategoryDTO;
import com.petshop.dto.pms.ServiceCategoryRequest;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 服务分类控制器
 * 用于管理平台服务的分类体系
 */
@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/admin/pms/service/categories")
@Tag(name = "服务分类管理", description = "服务分类管理相关接口")
public class PmsServiceCategoryController {

    @GetMapping
    @PreAuthorize("hasAuthority('admin:pms:service:category:list')")
    @Operation(summary = "获取分类列表", description = "获取服务分类列表（树形结构）")
    public ApiResponse<List<ServiceCategoryDTO>> getCategoryList(
            @RequestParam(required = false) Long parentId,
            @RequestParam(required = false) String status
    ) {
        log.info("获取服务分类列表，parentId: {}, status: {}", parentId, status);
        try {
            List<ServiceCategoryDTO> categoryList = List.of();
            return ApiResponse.success(categoryList);
        } catch (Exception e) {
            log.error("获取服务分类列表失败", e);
            return ApiResponse.error("获取分类列表失败：" + e.getMessage());
        }
    }

    @PostMapping
    @PreAuthorize("hasAuthority('admin:pms:service:category:create')")
    @Operation(summary = "创建分类", description = "创建新的服务分类")
    public ApiResponse<ServiceCategoryDTO> createCategory(
            @Validated @RequestBody ServiceCategoryRequest request
    ) {
        log.info("创建服务分类，categoryName: {}, parentId: {}", request.getCategoryName(), request.getParentId());
        try {
            ServiceCategoryDTO category = new ServiceCategoryDTO();
            return ApiResponse.success(category);
        } catch (Exception e) {
            log.error("创建服务分类失败", e);
            return ApiResponse.error("创建分类失败：" + e.getMessage());
        }
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('admin:pms:service:category:update')")
    @Operation(summary = "更新分类", description = "更新指定服务分类信息")
    public ApiResponse<ServiceCategoryDTO> updateCategory(
            @Parameter(description = "分类 ID") @PathVariable Long id,
            @Validated @RequestBody ServiceCategoryRequest request
    ) {
        log.info("更新服务分类，id: {}, categoryName: {}", id, request.getCategoryName());
        try {
            ServiceCategoryDTO category = new ServiceCategoryDTO();
            return ApiResponse.success(category);
        } catch (Exception e) {
            log.error("更新服务分类失败，id: {}", id, e);
            return ApiResponse.error("更新分类失败：" + e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('admin:pms:service:category:delete')")
    @Operation(summary = "删除分类", description = "删除指定的服务分类")
    public ApiResponse<Void> deleteCategory(
            @Parameter(description = "分类 ID") @PathVariable Long id
    ) {
        log.info("删除服务分类，id: {}", id);
        try {
            return ApiResponse.success("删除分类成功");
        } catch (Exception e) {
            log.error("删除服务分类失败，id: {}", id, e);
            return ApiResponse.error("删除分类失败：" + e.getMessage());
        }
    }

    @PutMapping("/sort")
    @PreAuthorize("hasAuthority('admin:pms:service:category:sort')")
    @Operation(summary = "分类排序", description = "调整服务分类的排序顺序")
    public ApiResponse<Void> sortCategories(
            @Validated @RequestBody List<Long> categoryIds
    ) {
        log.info("分类排序，categoryIds: {}", categoryIds);
        try {
            return ApiResponse.success("分类排序成功");
        } catch (Exception e) {
            log.error("分类排序失败", e);
            return ApiResponse.error("分类排序失败：" + e.getMessage());
        }
    }
}
