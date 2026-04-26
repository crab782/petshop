package com.petshop.controller.api.admin;

import com.petshop.dto.*;
import com.petshop.security.annotation.RequirePermission;
import com.petshop.service.category.ServiceTemplateService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Tag(name = "服务模板管理", description = "服务模板库管理相关接口（平台端/商家端）")
@RestController
@RequestMapping("/api")
@PreAuthorize("hasRole('ADMIN')")
public class ServiceTemplateController {

    @Autowired
    private ServiceTemplateService serviceTemplateService;

    @Operation(summary = "获取服务模板列表", description = "获取服务模板列表，支持关键字、类目、类型、状态筛选和分页")
    @GetMapping("/admin/service-templates")
    @RequirePermission(value = {"service:template:view"})
    public ResponseEntity<ApiResponse<Map<String, Object>>> getTemplates(
            @RequestParam(required = false) @Parameter(description = "关键字（模板名称/描述）") String keyword,
            @RequestParam(required = false) @Parameter(description = "类目 ID") Integer categoryId,
            @RequestParam(required = false) @Parameter(description = "模板类型") String templateType,
            @RequestParam(required = false) @Parameter(description = "状态") String status,
            @RequestParam(defaultValue = "0") @Parameter(description = "页码") int page,
            @RequestParam(defaultValue = "10") @Parameter(description = "每页大小") int pageSize) {

        List<ServiceTemplateDTO> templates = serviceTemplateService.findAll(
                keyword, categoryId, templateType, status, page, pageSize);

        return buildPageResult(templates, templates.size(), page, pageSize);
    }

    @Operation(summary = "获取服务模板详情", description = "根据 ID 获取服务模板详细信息")
    @GetMapping("/admin/service-templates/{id}")
    @RequirePermission(value = {"service:template:view"})
    public ResponseEntity<ApiResponse<ServiceTemplateDTO>> getTemplate(
            @PathVariable @Parameter(description = "模板 ID") Integer id) {

        ServiceTemplateDTO template = serviceTemplateService.findById(id);
        return ResponseEntity.ok(ApiResponse.success(template));
    }

    @Operation(summary = "创建服务模板", description = "创建新的服务模板")
    @PostMapping("/admin/service-templates")
    @RequirePermission(value = {"service:template:create"})
    public ResponseEntity<ApiResponse<ServiceTemplateDTO>> createTemplate(
            @Valid @RequestBody @Parameter(description = "服务模板创建请求") ServiceTemplateCreateRequest request) {

        ServiceTemplateDTO template = serviceTemplateService.create(request);
        return ResponseEntity.ok(ApiResponse.success("服务模板创建成功", template));
    }

    @Operation(summary = "更新服务模板", description = "更新服务模板信息")
    @PutMapping("/admin/service-templates/{id}")
    @RequirePermission(value = {"service:template:edit"})
    public ResponseEntity<ApiResponse<ServiceTemplateDTO>> updateTemplate(
            @PathVariable @Parameter(description = "模板 ID") Integer id,
            @Valid @RequestBody @Parameter(description = "服务模板更新请求") ServiceTemplateUpdateRequest request) {

        ServiceTemplateDTO template = serviceTemplateService.update(id, request);
        return ResponseEntity.ok(ApiResponse.success("服务模板更新成功", template));
    }

    @Operation(summary = "删除服务模板", description = "删除服务模板")
    @DeleteMapping("/admin/service-templates/{id}")
    @RequirePermission(value = {"service:template:delete"})
    public ResponseEntity<ApiResponse<Boolean>> deleteTemplate(
            @PathVariable @Parameter(description = "模板 ID") Integer id) {

        serviceTemplateService.delete(id);
        return ResponseEntity.ok(ApiResponse.success(true, "服务模板删除成功"));
    }

    @Operation(summary = "复制服务模板", description = "复制现有服务模板创建新模板")
    @PostMapping("/admin/service-templates/{id}/copy")
    @RequirePermission(value = {"service:template:create"})
    public ResponseEntity<ApiResponse<ServiceTemplateDTO>> copyTemplate(
            @PathVariable @Parameter(description = "模板 ID") Integer id,
            @Valid @RequestBody @Parameter(description = "复制请求") ServiceTemplateCopyRequest request) {

        ServiceTemplateDTO template = serviceTemplateService.copyTemplate(id, request);
        return ResponseEntity.ok(ApiResponse.success("服务模板复制成功", template));
    }

    @Operation(summary = "启用/禁用服务模板", description = "切换服务模板的启用状态")
    @PutMapping("/admin/service-templates/{id}/toggle")
    @RequirePermission(value = {"service:template:edit"})
    public ResponseEntity<ApiResponse<ServiceTemplateDTO>> toggleTemplateStatus(
            @PathVariable @Parameter(description = "模板 ID") Integer id) {

        ServiceTemplateDTO template = serviceTemplateService.toggleStatus(id);
        String action = "enabled".equals(template.getStatus()) ? "启用" : "禁用";
        return ResponseEntity.ok(ApiResponse.success("服务模板已" + action, template));
    }

    @Operation(summary = "获取模板使用统计", description = "获取服务模板的使用统计数据")
    @GetMapping("/admin/service-templates/{id}/usage-stats")
    @RequirePermission(value = {"service:template:view"})
    public ResponseEntity<ApiResponse<ServiceTemplateUsageStats>> getUsageStats(
            @PathVariable @Parameter(description = "模板 ID") Integer id) {

        ServiceTemplateUsageStats stats = serviceTemplateService.getUsageStats(id);
        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    @Operation(summary = "获取可用模板列表", description = "获取所有可用的标准服务模板（商家端）")
    @GetMapping("/merchant/service-templates/available")
    @RequirePermission(value = {"service:template:view"})
    public ResponseEntity<ApiResponse<List<ServiceTemplateDTO>>> getAvailableTemplates() {

        List<ServiceTemplateDTO> templates = serviceTemplateService.findAvailableTemplates();
        return ResponseEntity.ok(ApiResponse.success(templates));
    }

    @Operation(summary = "应用模板创建服务", description = "使用服务模板快速创建服务（商家端）")
    @PostMapping("/merchant/service-templates/{id}/apply")
    @RequirePermission(value = {"service:create"})
    public ResponseEntity<ApiResponse<ServiceTemplateDTO>> applyTemplate(
            @PathVariable @Parameter(description = "模板 ID") Integer id,
            @Valid @RequestBody(required = false) @Parameter(description = "应用请求") ServiceTemplateApplyRequest request) {

        Integer merchantId = getCurrentMerchantId();
        ServiceTemplateDTO template = serviceTemplateService.applyTemplate(id, request, merchantId);
        return ResponseEntity.ok(ApiResponse.success("模板应用成功", template));
    }

    private ResponseEntity<ApiResponse<Map<String, Object>>> buildPageResult(
            List<?> content, long totalElements, int page, int pageSize) {
        Map<String, Object> result = new HashMap<>();
        result.put("content", content);
        result.put("totalElements", totalElements);
        result.put("totalPages", (totalElements + pageSize - 1) / pageSize);
        result.put("number", page);
        result.put("size", pageSize);
        result.put("hasNext", page < (totalElements + pageSize - 1) / pageSize - 1);
        result.put("hasPrevious", page > 0);
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    private Integer getCurrentMerchantId() {
        return 1;
    }
}
