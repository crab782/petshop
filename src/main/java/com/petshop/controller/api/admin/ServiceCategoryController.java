package com.petshop.controller.api.admin;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.category.*;
import com.petshop.entity.ServiceCategory;
import com.petshop.security.annotation.RequirePermission;
import com.petshop.service.ServiceCategoryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Tag(name = "服务类目管理", description = "服务类目管理相关接口")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/admin/service-categories")
@PreAuthorize("hasRole('ADMIN')")
public class ServiceCategoryController {

    private final ServiceCategoryService serviceCategoryService;

    @Operation(summary = "获取服务类目树", description = "获取完整的服务类目树形结构")
    @GetMapping("/tree")
    @RequirePermission(value = {"category:service:view"})
    public ResponseEntity<ApiResponse<List<ServiceCategoryDTO>>> getTree() {
        log.info("获取服务类目树");
        try {
            List<ServiceCategoryDTO> tree = serviceCategoryService.getTree();
            return ResponseEntity.ok(ApiResponse.success(tree));
        } catch (Exception e) {
            log.error("获取服务类目树失败", e);
            return ResponseEntity.ok(ApiResponse.error("获取服务类目树失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取子类目列表", description = "获取指定父类目的子类目列表，支持懒加载")
    @GetMapping("/{id}/children")
    @RequirePermission(value = {"category:service:view"})
    public ResponseEntity<ApiResponse<List<ServiceCategoryDTO>>> getChildren(
            @PathVariable @Parameter(description = "父类目 ID") Integer id,
            @RequestParam(required = false, defaultValue = "false") @Parameter(description = "是否懒加载") boolean lazy
    ) {
        log.info("获取子类目列表，parentId: {}, lazy: {}", id, lazy);
        try {
            List<ServiceCategoryDTO> children = serviceCategoryService.getChildren(id, lazy);
            return ResponseEntity.ok(ApiResponse.success(children));
        } catch (Exception e) {
            log.error("获取子类目列表失败，parentId: {}", id, e);
            return ResponseEntity.ok(ApiResponse.error("获取子类目列表失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "创建服务类目", description = "创建新的服务类目")
    @PostMapping
    @RequirePermission(value = {"category:service:create"})
    public ResponseEntity<ApiResponse<ServiceCategoryDTO>> createCategory(
            @Validated @RequestBody @Parameter(description = "创建服务类目请求") CreateServiceCategoryDTO request
    ) {
        log.info("创建服务类目，name: {}, parentId: {}", request.getName(), request.getParentId());
        try {
            ServiceCategoryDTO category = serviceCategoryService.createCategory(request);
            return ResponseEntity.ok(ApiResponse.success("服务类目创建成功", category));
        } catch (Exception e) {
            log.error("创建服务类目失败", e);
            return ResponseEntity.ok(ApiResponse.error("创建服务类目失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "更新服务类目", description = "更新指定服务类目信息")
    @PutMapping("/{id}")
    @RequirePermission(value = {"category:service:edit"})
    public ResponseEntity<ApiResponse<ServiceCategoryDTO>> updateCategory(
            @PathVariable @Parameter(description = "类目 ID") Integer id,
            @Validated @RequestBody @Parameter(description = "更新服务类目请求") UpdateServiceCategoryDTO request
    ) {
        log.info("更新服务类目，id: {}, name: {}", id, request.getName());
        try {
            ServiceCategoryDTO category = serviceCategoryService.updateCategory(id, request);
            return ResponseEntity.ok(ApiResponse.success("服务类目更新成功", category));
        } catch (Exception e) {
            log.error("更新服务类目失败，id: {}", id, e);
            return ResponseEntity.ok(ApiResponse.error("更新服务类目失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "删除服务类目", description = "删除指定的服务类目（需校验关联服务和子类目）")
    @DeleteMapping("/{id}")
    @RequirePermission(value = {"category:service:delete"})
    public ResponseEntity<ApiResponse<Boolean>> deleteCategory(
            @PathVariable @Parameter(description = "类目 ID") Integer id
    ) {
        log.info("删除服务类目，id: {}", id);
        try {
            serviceCategoryService.deleteCategory(id);
            return ResponseEntity.ok(ApiResponse.success(true, "服务类目删除成功"));
        } catch (Exception e) {
            log.error("删除服务类目失败，id: {}", id, e);
            return ResponseEntity.ok(ApiResponse.error("删除服务类目失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "调整类目排序", description = "调整服务类目的排序顺序")
    @PutMapping("/{id}/sort")
    @RequirePermission(value = {"category:service:edit"})
    public ResponseEntity<ApiResponse<Boolean>> updateSort(
            @PathVariable @Parameter(description = "类目 ID") Integer id,
            @RequestParam @Parameter(description = "排序值") Integer sortOrder
    ) {
        log.info("调整类目排序，id: {}, sortOrder: {}", id, sortOrder);
        try {
            serviceCategoryService.updateSort(id, sortOrder);
            return ResponseEntity.ok(ApiResponse.success(true, "类目排序调整成功"));
        } catch (Exception e) {
            log.error("调整类目排序失败，id: {}", id, e);
            return ResponseEntity.ok(ApiResponse.error("调整类目排序失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "调整类目层级", description = "调整服务类目的父级和层级关系")
    @PutMapping("/{id}/move")
    @RequirePermission(value = {"category:service:edit"})
    public ResponseEntity<ApiResponse<Boolean>> moveCategory(
            @PathVariable @Parameter(description = "类目 ID") Integer id,
            @Validated @RequestBody @Parameter(description = "移动类目请求") MoveCategoryDTO request
    ) {
        log.info("调整类目层级，id: {}, parentId: {}, sortOrder: {}", id, request.getParentId(), request.getSortOrder());
        try {
            serviceCategoryService.moveCategory(id, request.getParentId(), request.getSortOrder());
            return ResponseEntity.ok(ApiResponse.success(true, "类目层级调整成功"));
        } catch (Exception e) {
            log.error("调整类目层级失败，id: {}", id, e);
            return ResponseEntity.ok(ApiResponse.error("调整类目层级失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取关联服务列表", description = "获取指定类目的关联服务列表")
    @GetMapping("/{id}/services")
    @RequirePermission(value = {"category:service:view"})
    public ResponseEntity<ApiResponse<List<ServiceCategory>>> getServicesByCategory(
            @PathVariable @Parameter(description = "类目 ID") Integer id
    ) {
        log.info("获取关联服务列表，categoryId: {}", id);
        try {
            List<ServiceCategory> services = serviceCategoryService.getServicesByCategory(id);
            return ResponseEntity.ok(ApiResponse.success(services));
        } catch (Exception e) {
            log.error("获取关联服务列表失败，categoryId: {}", id, e);
            return ResponseEntity.ok(ApiResponse.error("获取关联服务列表失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "批量导入服务类目", description = "批量导入服务类目（支持 Excel 文件上传）")
    @PostMapping("/import")
    @RequirePermission(value = {"category:service:create"})
    public ResponseEntity<ApiResponse<Map<String, Object>>> importCategories(
            @RequestParam @Parameter(description = "导入文件") MultipartFile file
    ) {
        log.info("批量导入服务类目，fileName: {}", file.getOriginalFilename());
        try {
            List<ImportServiceCategoryDTO> categories = parseImportFile(file);
            int count = serviceCategoryService.importCategories(categories);
            
            Map<String, Object> result = new HashMap<>();
            result.put("count", count);
            result.put("fileName", file.getOriginalFilename());
            
            return ResponseEntity.ok(ApiResponse.success("批量导入成功，共导入 " + count + " 条记录", result));
        } catch (Exception e) {
            log.error("批量导入服务类目失败", e);
            return ResponseEntity.ok(ApiResponse.error("批量导入失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "导出服务类目", description = "导出所有服务类目数据")
    @GetMapping("/export")
    @RequirePermission(value = {"category:service:view"})
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> exportCategories() {
        log.info("导出服务类目");
        try {
            List<Map<String, Object>> data = serviceCategoryService.exportCategories();
            return ResponseEntity.ok(ApiResponse.success(data));
        } catch (Exception e) {
            log.error("导出服务类目失败", e);
            return ResponseEntity.ok(ApiResponse.error("导出服务类目失败：" + e.getMessage()));
        }
    }

    private List<ImportServiceCategoryDTO> parseImportFile(MultipartFile file) throws IOException {
        // TODO: 实现 Excel 文件解析逻辑
        // 这里暂时返回空列表作为示例
        log.warn("Excel 文件解析功能待实现，当前返回空列表");
        return List.of();
    }
}
