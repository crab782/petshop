package com.petshop.controller.api.admin;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.category.*;
import com.petshop.security.annotation.RequirePermission;
import com.petshop.service.category.CategoryAccessRuleService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/category-access-rules")
@Tag(name = "类目准入规则管理", description = "平台端类目准入规则相关接口")
public class CategoryAccessRuleController {

    @Autowired
    private CategoryAccessRuleService categoryAccessRuleService;

    @Operation(summary = "获取准入规则列表", description = "获取所有类目的准入规则列表")
    @GetMapping
    @RequirePermission(roles = {"admin"})
    public ResponseEntity<ApiResponse<List<CategoryAccessRuleDTO>>> getRules() {
        List<CategoryAccessRuleDTO> rules = categoryAccessRuleService.findAll();
        return ResponseEntity.ok(ApiResponse.success(rules));
    }

    @Operation(summary = "获取类目的准入规则", description = "获取指定类目的所有准入规则")
    @GetMapping("/category/{categoryId}")
    @RequirePermission(roles = {"admin"})
    public ResponseEntity<ApiResponse<List<CategoryAccessRuleDTO>>> getRulesByCategory(
            @PathVariable Integer categoryId,
            @RequestParam String categoryType) {
        List<CategoryAccessRuleDTO> rules = categoryAccessRuleService.findByCategoryId(categoryId, categoryType);
        return ResponseEntity.ok(ApiResponse.success(rules));
    }

    @Operation(summary = "按类目类型获取规则", description = "获取指定类型（service/product）的所有规则")
    @GetMapping("/by-type/{categoryType}")
    @RequirePermission(roles = {"admin"})
    public ResponseEntity<ApiResponse<List<CategoryAccessRuleDTO>>> getRulesByType(
            @PathVariable String categoryType) {
        List<CategoryAccessRuleDTO> rules = categoryAccessRuleService.findByCategoryType(categoryType);
        return ResponseEntity.ok(ApiResponse.success(rules));
    }

    @Operation(summary = "创建准入规则", description = "为指定类目创建新的准入规则")
    @PostMapping
    @RequirePermission(roles = {"admin"})
    public ResponseEntity<ApiResponse<CategoryAccessRuleDTO>> createRule(
            @RequestBody @Valid CategoryAccessRuleCreateRequest request) {
        CategoryAccessRuleDTO rule = categoryAccessRuleService.create(request);
        return ResponseEntity.ok(ApiResponse.success("准入规则创建成功", rule));
    }

    @Operation(summary = "更新准入规则", description = "更新指定规则的信息")
    @PutMapping("/{id}")
    @RequirePermission(roles = {"admin"})
    public ResponseEntity<ApiResponse<CategoryAccessRuleDTO>> updateRule(
            @PathVariable Integer id,
            @RequestBody @Valid CategoryAccessRuleUpdateRequest request) {
        CategoryAccessRuleDTO rule = categoryAccessRuleService.update(id, request);
        return ResponseEntity.ok(ApiResponse.success("准入规则更新成功", rule));
    }

    @Operation(summary = "删除准入规则", description = "删除指定的准入规则")
    @DeleteMapping("/{id}")
    @RequirePermission(roles = {"admin"})
    public ResponseEntity<ApiResponse<Boolean>> deleteRule(@PathVariable Integer id) {
        categoryAccessRuleService.delete(id);
        return ResponseEntity.ok(ApiResponse.success("准入规则删除成功", true));
    }

    @Operation(summary = "启用/禁用规则", description = "切换指定规则的状态")
    @PutMapping("/{id}/toggle")
    @RequirePermission(roles = {"admin"})
    public ResponseEntity<ApiResponse<CategoryAccessRuleDTO>> toggleRuleStatus(@PathVariable Integer id) {
        CategoryAccessRuleDTO rule = categoryAccessRuleService.toggleStatus(id);
        String action = "enabled".equals(rule.getStatus()) ? "启用" : "禁用";
        return ResponseEntity.ok(ApiResponse.success("规则已" + action, rule));
    }

    @Operation(summary = "批量删除规则", description = "批量删除多个准入规则")
    @DeleteMapping("/batch")
    @RequirePermission(roles = {"admin"})
    public ResponseEntity<ApiResponse<Boolean>> batchDelete(@RequestBody List<Integer> ids) {
        categoryAccessRuleService.batchDelete(ids);
        return ResponseEntity.ok(ApiResponse.success("批量删除成功", true));
    }

    @Operation(summary = "批量启用规则", description = "批量启用多个准入规则")
    @PutMapping("/batch/enable")
    @RequirePermission(roles = {"admin"})
    public ResponseEntity<ApiResponse<Integer>> batchEnable(@RequestBody List<Integer> ids) {
        int count = categoryAccessRuleService.batchEnable(ids);
        return ResponseEntity.ok(ApiResponse.success("批量启用成功", count));
    }

    @Operation(summary = "批量禁用规则", description = "批量禁用多个准入规则")
    @PutMapping("/batch/disable")
    @RequirePermission(roles = {"admin"})
    public ResponseEntity<ApiResponse<Integer>> batchDisable(@RequestBody List<Integer> ids) {
        int count = categoryAccessRuleService.batchDisable(ids);
        return ResponseEntity.ok(ApiResponse.success("批量禁用成功", count));
    }

    @Operation(summary = "校验商家资质", description = "校验商家是否满足指定类目的资质要求")
    @PostMapping("/validate")
    @RequirePermission(roles = {"admin"})
    public ResponseEntity<ApiResponse<QualificationValidationResult>> validateQualification(
            @RequestBody @Valid QualificationValidationRequest request) {
        QualificationValidationResult result = categoryAccessRuleService.validateQualification(request);
        String message = result.getPassed() ? "资质校验通过" : "资质校验不通过";
        return ResponseEntity.ok(ApiResponse.success(message, result));
    }

    @Operation(summary = "获取规则统计", description = "获取准入规则的统计数据")
    @GetMapping("/statistics")
    @RequirePermission(roles = {"admin"})
    public ResponseEntity<ApiResponse<Map<String, Object>>> getStatistics() {
        Map<String, Object> statistics = categoryAccessRuleService.getRuleStatistics();
        return ResponseEntity.ok(ApiResponse.success(statistics));
    }

    @Operation(summary = "获取规则详情", description = "获取指定规则的详细信息")
    @GetMapping("/{id}")
    @RequirePermission(roles = {"admin"})
    public ResponseEntity<ApiResponse<CategoryAccessRuleDTO>> getRuleDetail(@PathVariable Integer id) {
        CategoryAccessRuleDTO rule = categoryAccessRuleService.findById(id);
        return ResponseEntity.ok(ApiResponse.success(rule));
    }
}
