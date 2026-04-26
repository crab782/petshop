package com.petshop.controller.admin.crm;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.PageResponse;
import com.petshop.entity.crm.CrmCustomerServiceSatisfaction;
import com.petshop.service.crm.CrmCustomerServiceSatisfactionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * 平台端 CRM 客服满意度管理控制器
 * 提供满意度概览、客服绩效、满意度趋势、满意度列表等功能
 */
@Tag(name = "平台端 CRM - 客服满意度管理", description = "平台管理员使用的 CRM 客服满意度管理 API")
@RestController
@RequestMapping("/api/admin/crm/service/satisfaction")
@SecurityRequirement(name = "sessionAuth")
public class CrmCustomerServiceSatisfactionController {

    @Autowired
    private CrmCustomerServiceSatisfactionService crmCustomerServiceSatisfactionService;

    private boolean isAdminAuthenticated() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.isAuthenticated()) {
            return authentication.getAuthorities().stream()
                    .anyMatch(auth -> auth.getAuthority().equals("ROLE_admin"));
        }
        return false;
    }

    @Operation(summary = "获取满意度列表", description = "获取客服满意度评价列表，支持分页、搜索、筛选")
    @GetMapping("/list")
    public ApiResponse<PageResponse<CrmCustomerServiceSatisfaction>> getSatisfactionList(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") int page,
            @Parameter(description = "每页数量", example = "10") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "客服人员 ID") @RequestParam(required = false) Integer agentId,
            @Parameter(description = "满意度评分") @RequestParam(required = false) Integer score,
            @Parameter(description = "开始日期") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "结束日期") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        Page<CrmCustomerServiceSatisfaction> satisfactionPage = crmCustomerServiceSatisfactionService.getSatisfactions(
                page, size, agentId, score, startDate, endDate);
        
        PageResponse<CrmCustomerServiceSatisfaction> pageResponse = PageResponse.<CrmCustomerServiceSatisfaction>builder()
                .data(satisfactionPage.getRecords())
                .total(satisfactionPage.getTotal())
                .page((int) satisfactionPage.getCurrent())
                .pageSize((int) satisfactionPage.getSize())
                .totalPages((int) ((satisfactionPage.getTotal() + size - 1) / size))
                .build();
        
        return ApiResponse.success(pageResponse);
    }

    @Operation(summary = "获取满意度详情", description = "根据满意度 ID 获取详细信息")
    @GetMapping("/{satisfactionId}")
    public ApiResponse<CrmCustomerServiceSatisfaction> getSatisfactionDetail(
            @Parameter(description = "满意度 ID", required = true) @PathVariable Integer satisfactionId) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        CrmCustomerServiceSatisfaction satisfaction = crmCustomerServiceSatisfactionService.getSatisfactionById(satisfactionId);
        if (satisfaction == null) {
            return ApiResponse.error(404, "满意度评价不存在");
        }
        
        return ApiResponse.success(satisfaction);
    }

    @Operation(summary = "获取满意度概览", description = "获取客服满意度整体统计数据")
    @GetMapping("/overview")
    public ApiResponse<Map<String, Object>> getSatisfactionOverview() {
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        Map<String, Object> overview = crmCustomerServiceSatisfactionService.getSatisfactionOverview();
        return ApiResponse.success(overview);
    }

    @Operation(summary = "获取客服绩效", description = "获取指定客服人员的详细绩效数据")
    @GetMapping("/agents/{agentId}/performance")
    public ApiResponse<Map<String, Object>> getAgentPerformance(
            @Parameter(description = "客服人员 ID", required = true) @PathVariable Integer agentId) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        Map<String, Object> performance = crmCustomerServiceSatisfactionService.getAgentPerformance(agentId);
        return ApiResponse.success(performance);
    }

    @Operation(summary = "获取满意度趋势", description = "获取满意度评分的趋势数据")
    @GetMapping("/trends")
    public ApiResponse<List<Map<String, Object>>> getSatisfactionTrends(
            @Parameter(description = "开始日期", required = true) @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "结束日期", required = true) @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate,
            @Parameter(description = "分组方式：day-按日，week-按周，month-按月", defaultValue = "day") 
            @RequestParam(defaultValue = "day") String groupBy) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        List<Map<String, Object>> trends = crmCustomerServiceSatisfactionService.getSatisfactionTrends(startDate, endDate, groupBy);
        return ApiResponse.success(trends);
    }

    @Operation(summary = "获取客服统计", description = "获取指定客服人员的详细统计数据")
    @GetMapping("/agents/{agentId}/statistics")
    public ApiResponse<Map<String, Object>> getAgentStatistics(
            @Parameter(description = "客服人员 ID", required = true) @PathVariable Integer agentId) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        Map<String, Object> statistics = crmCustomerServiceSatisfactionService.getAgentStatistics(agentId);
        return ApiResponse.success(statistics);
    }

    @Operation(summary = "回复满意度评价", description = "对用户的满意度评价进行回复")
    @PostMapping("/{satisfactionId}/reply")
    public ApiResponse<CrmCustomerServiceSatisfaction> replySatisfaction(
            @Parameter(description = "满意度 ID", required = true) @PathVariable Integer satisfactionId,
            @Parameter(description = "回复内容", required = true) @RequestParam String replyContent) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        try {
            CrmCustomerServiceSatisfaction satisfaction = crmCustomerServiceSatisfactionService.replySatisfaction(satisfactionId, replyContent);
            return ApiResponse.success(satisfaction, "回复成功");
        } catch (Exception e) {
            return ApiResponse.error(500, "回复失败：" + e.getMessage());
        }
    }

    @Operation(summary = "创建满意度评价", description = "创建新的满意度评价记录")
    @PostMapping
    public ApiResponse<CrmCustomerServiceSatisfaction> createSatisfaction(
            @RequestBody CrmCustomerServiceSatisfaction satisfaction) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        try {
            CrmCustomerServiceSatisfaction createdSatisfaction = crmCustomerServiceSatisfactionService.createSatisfaction(satisfaction);
            return ApiResponse.success(createdSatisfaction, "满意度评价创建成功");
        } catch (Exception e) {
            return ApiResponse.error(500, "创建满意度评价失败：" + e.getMessage());
        }
    }

    @Operation(summary = "删除满意度评价", description = "根据 ID 删除满意度评价")
    @DeleteMapping("/{satisfactionId}")
    public ApiResponse<Boolean> deleteSatisfaction(
            @Parameter(description = "满意度 ID", required = true) @PathVariable Integer satisfactionId) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        try {
            crmCustomerServiceSatisfactionService.deleteSatisfaction(satisfactionId);
            return ApiResponse.success(true, "满意度评价删除成功");
        } catch (Exception e) {
            return ApiResponse.error(500, "删除满意度评价失败：" + e.getMessage());
        }
    }

    @Operation(summary = "批量删除满意度评价", description = "批量删除满意度评价")
    @DeleteMapping("/batch")
    public ApiResponse<Boolean> batchDeleteSatisfactions(
            @Parameter(description = "满意度 ID 列表", required = true) @RequestBody List<Integer> ids) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        try {
            crmCustomerServiceSatisfactionService.batchDeleteSatisfactions(ids);
            return ApiResponse.success(true, "批量删除满意度评价成功");
        } catch (Exception e) {
            return ApiResponse.error(500, "批量删除满意度评价失败：" + e.getMessage());
        }
    }
}
