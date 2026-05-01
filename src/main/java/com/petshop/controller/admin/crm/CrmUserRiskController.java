package com.petshop.controller.admin.crm;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.PageResponse;
import com.petshop.entity.crm.CrmUserRisk;
import com.petshop.service.crm.CrmUserRiskService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/crm")
@Tag(name = "平台端 CRM - 用户风险管理", description = "平台管理员使用的 CRM 用户风险管理 API")
@SecurityRequirement(name = "sessionAuth")
public class CrmUserRiskController {

    @Autowired
    private CrmUserRiskService crmUserRiskService;

    private boolean isAdminAuthenticated() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.isAuthenticated()) {
            return authentication.getAuthorities().stream()
                    .anyMatch(auth -> auth.getAuthority().equals("ROLE_admin"));
        }
        return false;
    }

    @Operation(summary = "获取风险用户列表", description = "获取所有风险用户的列表")
    @GetMapping("/users/risks")
    public ApiResponse<PageResponse<CrmUserRisk>> getRiskUsers(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") int page,
            @Parameter(description = "每页数量", example = "10") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "风险等级") @RequestParam(required = false) String riskLevel,
            @Parameter(description = "状态") @RequestParam(required = false) String status) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        Page<CrmUserRisk> riskPage = crmUserRiskService.getRisks(page, size, riskLevel, status);
        
        PageResponse<CrmUserRisk> pageResponse = PageResponse.<CrmUserRisk>builder()
                .data(riskPage.getRecords())
                .total(riskPage.getTotal())
                .page((int) riskPage.getCurrent())
                .pageSize((int) riskPage.getSize())
                .totalPages((int) ((riskPage.getTotal() + size - 1) / size))
                .build();
        
        return ApiResponse.success(pageResponse);
    }

    @Operation(summary = "记录用户违规", description = "记录用户的违规行为")
    @PostMapping("/users/{userId}/violation")
    public ApiResponse<Boolean> recordViolation(
            @Parameter(description = "用户 ID", required = true) @PathVariable Integer userId,
            @Parameter(description = "违规类型", required = true) @RequestParam String violationType,
            @Parameter(description = "违规描述", required = true) @RequestParam String description) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        try {
            crmUserRiskService.recordViolation(userId, violationType, description);
            return ApiResponse.success("违规记录成功", true);
        } catch (Exception e) {
            return ApiResponse.error(500, "记录违规失败：" + e.getMessage());
        }
    }

    @Operation(summary = "获取流失预警用户列表", description = "获取有流失风险的用户列表")
    @GetMapping("/users/churn-warning")
    public ApiResponse<List<CrmUserRisk>> getChurnWarningUsers(
            @Parameter(description = "流失概率阈值", example = "0.6") @RequestParam(defaultValue = "0.6") Double threshold) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        List<CrmUserRisk> users = crmUserRiskService.getChurnWarningUsers(threshold);
        return ApiResponse.success(users);
    }

    @Operation(summary = "获取用户风险详情", description = "获取指定用户的风险详情")
    @GetMapping("/users/{userId}/risk")
    public ApiResponse<CrmUserRisk> getUserRisk(
            @Parameter(description = "用户 ID", required = true) @PathVariable Integer userId) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        CrmUserRisk risk = crmUserRiskService.getRiskByUserId(userId);
        if (risk == null) {
            return ApiResponse.error(404, "用户风险记录不存在");
        }
        
        return ApiResponse.success(risk);
    }

    @Operation(summary = "更新用户风险等级", description = "更新用户的风险等级")
    @PutMapping("/users/{userId}/risk-level")
    public ApiResponse<Boolean> updateUserRiskLevel(
            @Parameter(description = "用户 ID", required = true) @PathVariable Integer userId,
            @Parameter(description = "风险等级", required = true) @RequestParam String riskLevel,
            @Parameter(description = "风险描述") @RequestParam(required = false) String description) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        try {
            crmUserRiskService.updateRiskLevel(userId, riskLevel, description);
            return ApiResponse.success("风险等级更新成功", true);
        } catch (Exception e) {
            return ApiResponse.error(500, "更新风险等级失败：" + e.getMessage());
        }
    }

    @Operation(summary = "更新用户流失概率", description = "更新用户的流失概率")
    @PutMapping("/users/{userId}/churn-probability")
    public ApiResponse<Boolean> updateUserChurnProbability(
            @Parameter(description = "用户 ID", required = true) @PathVariable Integer userId,
            @Parameter(description = "流失概率", required = true) @RequestParam Double probability,
            @Parameter(description = "流失原因") @RequestParam(required = false) String reason) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        try {
            crmUserRiskService.updateChurnProbability(userId, probability, reason);
            return ApiResponse.success("流失概率更新成功", true);
        } catch (Exception e) {
            return ApiResponse.error(500, "更新流失概率失败：" + e.getMessage());
        }
    }

    @Operation(summary = "标记用户预警", description = "将用户标记为预警状态")
    @PutMapping("/users/{userId}/warning")
    public ApiResponse<Boolean> markUserWarning(
            @Parameter(description = "用户 ID", required = true) @PathVariable Integer userId,
            @Parameter(description = "预警等级", required = true) @RequestParam String warningLevel,
            @Parameter(description = "备注") @RequestParam(required = false) String remark) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        try {
            crmUserRiskService.markUserAsWarning(userId, warningLevel, remark);
            return ApiResponse.success("用户预警标记成功", true);
        } catch (Exception e) {
            return ApiResponse.error(500, "标记用户预警失败：" + e.getMessage());
        }
    }

    @Operation(summary = "获取高风险用户列表", description = "获取所有高风险用户列表")
    @GetMapping("/users/high-risk")
    public ApiResponse<List<CrmUserRisk>> getHighRiskUsers() {
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        List<CrmUserRisk> users = crmUserRiskService.getHighRiskUsers();
        return ApiResponse.success(users);
    }

    @Operation(summary = "获取风险统计", description = "获取用户风险相关统计数据")
    @GetMapping("/users/risks/statistics")
    public ApiResponse<Map<String, Object>> getRiskStatistics() {
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        Map<String, Object> stats = crmUserRiskService.getRiskStatistics();
        return ApiResponse.success(stats);
    }
}
