package com.petshop.controller.admin.crm;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.PageResponse;
import com.petshop.entity.crm.CrmCustomerServiceScript;
import com.petshop.service.crm.CrmCustomerServiceScriptService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * 平台端 CRM 客服话术管理控制器
 * 提供话术列表、添加话术、更新话术、删除话术、话术统计等功能
 */
@Tag(name = "平台端 CRM - 客服话术管理", description = "平台管理员使用的 CRM 客服话术管理 API")
@RestController
@RequestMapping("/api/admin/crm/service/scripts")
@SecurityRequirement(name = "sessionAuth")
public class CrmCustomerServiceScriptController {

    @Autowired
    private CrmCustomerServiceScriptService crmCustomerServiceScriptService;

    private boolean isAdminAuthenticated() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.isAuthenticated()) {
            return authentication.getAuthorities().stream()
                    .anyMatch(auth -> auth.getAuthority().equals("ROLE_admin"));
        }
        return false;
    }

    @Operation(summary = "获取话术列表", description = "获取客服话术列表，支持分页、搜索、筛选")
    @GetMapping
    public ApiResponse<PageResponse<CrmCustomerServiceScript>> getScripts(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") int page,
            @Parameter(description = "每页数量", example = "10") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "分类") @RequestParam(required = false) String category,
            @Parameter(description = "是否启用") @RequestParam(required = false) Boolean isActive,
            @Parameter(description = "搜索关键字") @RequestParam(required = false) String keyword) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        Page<CrmCustomerServiceScript> scriptPage = crmCustomerServiceScriptService.getScripts(page, size, category, isActive, keyword);
        
        PageResponse<CrmCustomerServiceScript> pageResponse = PageResponse.<CrmCustomerServiceScript>builder()
                .data(scriptPage.getRecords())
                .total(scriptPage.getTotal())
                .page((int) scriptPage.getCurrent())
                .pageSize((int) scriptPage.getSize())
                .totalPages((int) ((scriptPage.getTotal() + size - 1) / size))
                .build();
        
        return ApiResponse.success(pageResponse);
    }

    @Operation(summary = "获取所有启用的话术", description = "获取所有状态为启用的客服话术列表")
    @GetMapping("/active")
    public ApiResponse<List<CrmCustomerServiceScript>> getAllActiveScripts() {
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        List<CrmCustomerServiceScript> scripts = crmCustomerServiceScriptService.getAllActiveScripts();
        return ApiResponse.success(scripts);
    }

    @Operation(summary = "获取话术详情", description = "根据话术 ID 获取详细信息")
    @GetMapping("/{scriptId}")
    public ApiResponse<CrmCustomerServiceScript> getScriptDetail(
            @Parameter(description = "话术 ID", required = true) @PathVariable Integer scriptId) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        CrmCustomerServiceScript script = crmCustomerServiceScriptService.getScriptById(scriptId);
        if (script == null) {
            return ApiResponse.error(404, "话术不存在");
        }
        
        return ApiResponse.success(script);
    }

    @Operation(summary = "添加话术", description = "创建新的客服话术")
    @PostMapping
    public ApiResponse<CrmCustomerServiceScript> createScript(
            @RequestBody CrmCustomerServiceScript script) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        try {
            CrmCustomerServiceScript createdScript = crmCustomerServiceScriptService.createScript(script);
            return ApiResponse.success("话术添加成功", createdScript);
        } catch (Exception e) {
            return ApiResponse.error(500, "添加话术失败：" + e.getMessage());
        }
    }

    @Operation(summary = "更新话术", description = "更新客服话术信息")
    @PutMapping("/{scriptId}")
    public ApiResponse<CrmCustomerServiceScript> updateScript(
            @Parameter(description = "话术 ID", required = true) @PathVariable Integer scriptId,
            @RequestBody CrmCustomerServiceScript script) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        script.setId(scriptId);
        try {
            CrmCustomerServiceScript updatedScript = crmCustomerServiceScriptService.updateScript(script);
            return ApiResponse.success("话术更新成功", updatedScript);
        } catch (Exception e) {
            return ApiResponse.error(500, "更新话术失败：" + e.getMessage());
        }
    }

    @Operation(summary = "删除话术", description = "根据 ID 删除客服话术")
    @DeleteMapping("/{scriptId}")
    public ApiResponse<Boolean> deleteScript(
            @Parameter(description = "话术 ID", required = true) @PathVariable Integer scriptId) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        try {
            crmCustomerServiceScriptService.deleteScript(scriptId);
            return ApiResponse.success("话术删除成功", true);
        } catch (Exception e) {
            return ApiResponse.error(500, "删除话术失败：" + e.getMessage());
        }
    }

    @Operation(summary = "批量删除话术", description = "批量删除客服话术")
    @DeleteMapping("/batch")
    public ApiResponse<Boolean> batchDeleteScripts(
            @Parameter(description = "话术 ID 列表", required = true) @RequestBody List<Integer> ids) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        try {
            crmCustomerServiceScriptService.batchDeleteScripts(ids);
            return ApiResponse.success("批量删除话术成功", true);
        } catch (Exception e) {
            return ApiResponse.error(500, "批量删除话术失败：" + e.getMessage());
        }
    }

    @Operation(summary = "更新话术状态", description = "更新客服话术的启用状态")
    @PutMapping("/{scriptId}/status")
    public ApiResponse<CrmCustomerServiceScript> updateScriptStatus(
            @Parameter(description = "话术 ID", required = true) @PathVariable Integer scriptId,
            @Parameter(description = "是否启用", required = true) @RequestParam Boolean isActive) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        try {
            CrmCustomerServiceScript script = crmCustomerServiceScriptService.updateScriptStatus(scriptId, isActive);
            return ApiResponse.success("话术状态更新成功", script);
        } catch (Exception e) {
            return ApiResponse.error(500, "更新话术状态失败：" + e.getMessage());
        }
    }

    @Operation(summary = "获取话术统计", description = "获取客服话术统计数据")
    @GetMapping("/statistics")
    public ApiResponse<Map<String, Object>> getScriptStatistics() {
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        Map<String, Object> statistics = crmCustomerServiceScriptService.getScriptStatistics();
        return ApiResponse.success(statistics);
    }

    @Operation(summary = "搜索话术", description = "根据关键字搜索客服话术")
    @GetMapping("/search")
    public ApiResponse<List<CrmCustomerServiceScript>> searchScripts(
            @Parameter(description = "搜索关键字", required = true) @RequestParam String keyword) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        List<CrmCustomerServiceScript> scripts = crmCustomerServiceScriptService.searchScriptsByKeyword(keyword);
        return ApiResponse.success(scripts);
    }

    @Operation(summary = "增加话术使用次数", description = "增加指定话术的使用次数")
    @PostMapping("/{scriptId}/increment-usage")
    public ApiResponse<Boolean> incrementUsageCount(
            @Parameter(description = "话术 ID", required = true) @PathVariable Integer scriptId) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        try {
            crmCustomerServiceScriptService.incrementUsageCount(scriptId);
            return ApiResponse.success("使用次数增加成功", true);
        } catch (Exception e) {
            return ApiResponse.error(500, "增加使用次数失败：" + e.getMessage());
        }
    }
}
