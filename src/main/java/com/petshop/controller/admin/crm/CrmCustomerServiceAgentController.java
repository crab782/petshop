package com.petshop.controller.admin.crm;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.PageResponse;
import com.petshop.entity.crm.CrmCustomerServiceAgent;
import com.petshop.service.crm.CrmCustomerServiceAgentService;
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
 * 平台端 CRM 客服团队管理控制器
 * 提供客服列表、添加客服、更新客服、删除客服、客服统计等功能
 */
@Tag(name = "平台端 CRM - 客服团队管理", description = "平台管理员使用的 CRM 客服团队管理 API")
@RestController
@RequestMapping("/api/admin/crm/service/agents")
@SecurityRequirement(name = "sessionAuth")
public class CrmCustomerServiceAgentController {

    @Autowired
    private CrmCustomerServiceAgentService crmCustomerServiceAgentService;

    private boolean isAdminAuthenticated() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.isAuthenticated()) {
            return authentication.getAuthorities().stream()
                    .anyMatch(auth -> auth.getAuthority().equals("ROLE_admin"));
        }
        return false;
    }

    @Operation(summary = "获取客服列表", description = "获取客服人员列表，支持分页、搜索、筛选")
    @GetMapping
    public ApiResponse<PageResponse<CrmCustomerServiceAgent>> getAgents(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") int page,
            @Parameter(description = "每页数量", example = "10") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "客服状态") @RequestParam(required = false) String status,
            @Parameter(description = "部门") @RequestParam(required = false) String department,
            @Parameter(description = "搜索关键字") @RequestParam(required = false) String keyword) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        Page<CrmCustomerServiceAgent> agentPage = crmCustomerServiceAgentService.getAgents(page, size, status, department, keyword);
        
        PageResponse<CrmCustomerServiceAgent> pageResponse = PageResponse.<CrmCustomerServiceAgent>builder()
                .data(agentPage.getRecords())
                .total(agentPage.getTotal())
                .page((int) agentPage.getCurrent())
                .pageSize((int) agentPage.getSize())
                .totalPages((int) ((agentPage.getTotal() + size - 1) / size))
                .build();
        
        return ApiResponse.success(pageResponse);
    }

    @Operation(summary = "获取所有活跃客服", description = "获取所有状态为活跃的客服人员列表")
    @GetMapping("/active")
    public ApiResponse<List<CrmCustomerServiceAgent>> getAllActiveAgents() {
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        List<CrmCustomerServiceAgent> agents = crmCustomerServiceAgentService.getAllActiveAgents();
        return ApiResponse.success(agents);
    }

    @Operation(summary = "获取客服详情", description = "根据客服 ID 获取详细信息")
    @GetMapping("/{agentId}")
    public ApiResponse<CrmCustomerServiceAgent> getAgentDetail(
            @Parameter(description = "客服人员 ID", required = true) @PathVariable Integer agentId) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        CrmCustomerServiceAgent agent = crmCustomerServiceAgentService.getAgentById(agentId);
        if (agent == null) {
            return ApiResponse.error(404, "客服人员不存在");
        }
        
        return ApiResponse.success(agent);
    }

    @Operation(summary = "添加客服人员", description = "创建新的客服人员")
    @PostMapping
    public ApiResponse<CrmCustomerServiceAgent> createAgent(
            @RequestBody CrmCustomerServiceAgent agent) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        try {
            CrmCustomerServiceAgent createdAgent = crmCustomerServiceAgentService.createAgent(agent);
            return ApiResponse.success("客服人员添加成功", createdAgent);
        } catch (Exception e) {
            return ApiResponse.error(500, "添加客服人员失败：" + e.getMessage());
        }
    }

    @Operation(summary = "更新客服人员", description = "更新客服人员信息")
    @PutMapping("/{agentId}")
    public ApiResponse<CrmCustomerServiceAgent> updateAgent(
            @Parameter(description = "客服人员 ID", required = true) @PathVariable Integer agentId,
            @RequestBody CrmCustomerServiceAgent agent) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        agent.setId(agentId);
        try {
            CrmCustomerServiceAgent updatedAgent = crmCustomerServiceAgentService.updateAgent(agent);
            return ApiResponse.success("客服人员信息更新成功", updatedAgent);
        } catch (Exception e) {
            return ApiResponse.error(500, "更新客服人员失败：" + e.getMessage());
        }
    }

    @Operation(summary = "删除客服人员", description = "根据 ID 删除客服人员")
    @DeleteMapping("/{agentId}")
    public ApiResponse<Boolean> deleteAgent(
            @Parameter(description = "客服人员 ID", required = true) @PathVariable Integer agentId) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        try {
            crmCustomerServiceAgentService.deleteAgent(agentId);
            return ApiResponse.success("客服人员删除成功", true);
        } catch (Exception e) {
            return ApiResponse.error(500, "删除客服人员失败：" + e.getMessage());
        }
    }

    @Operation(summary = "批量删除客服人员", description = "批量删除客服人员")
    @DeleteMapping("/batch")
    public ApiResponse<Boolean> batchDeleteAgents(
            @Parameter(description = "客服人员 ID 列表", required = true) @RequestBody List<Integer> ids) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        try {
            crmCustomerServiceAgentService.batchDeleteAgents(ids);
            return ApiResponse.success("批量删除客服人员成功", true);
        } catch (Exception e) {
            return ApiResponse.error(500, "批量删除客服人员失败：" + e.getMessage());
        }
    }

    @Operation(summary = "更新客服状态", description = "更新客服人员的工作状态")
    @PutMapping("/{agentId}/status")
    public ApiResponse<CrmCustomerServiceAgent> updateAgentStatus(
            @Parameter(description = "客服人员 ID", required = true) @PathVariable Integer agentId,
            @Parameter(description = "状态", required = true) @RequestParam String status) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        try {
            CrmCustomerServiceAgent agent = crmCustomerServiceAgentService.updateAgentStatus(agentId, status);
            return ApiResponse.success("客服状态更新成功", agent);
        } catch (Exception e) {
            return ApiResponse.error(500, "更新客服状态失败：" + e.getMessage());
        }
    }

    @Operation(summary = "获取客服统计", description = "获取客服团队统计数据")
    @GetMapping("/statistics")
    public ApiResponse<Map<String, Object>> getAgentStatistics() {
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        Map<String, Object> statistics = crmCustomerServiceAgentService.getAgentStatistics();
        return ApiResponse.success(statistics);
    }

    @Operation(summary = "获取可用客服", description = "获取当前可接单的客服人员列表")
    @GetMapping("/available")
    public ApiResponse<List<CrmCustomerServiceAgent>> getAvailableAgents() {
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        List<CrmCustomerServiceAgent> agents = crmCustomerServiceAgentService.getAvailableAgents();
        return ApiResponse.success(agents);
    }

    @Operation(summary = "分配工单给客服", description = "将工单分配给指定客服人员")
    @PostMapping("/{agentId}/assign-ticket")
    public ApiResponse<CrmCustomerServiceAgent> assignTicketToAgent(
            @Parameter(description = "客服人员 ID", required = true) @PathVariable Integer agentId,
            @Parameter(description = "工单 ID", required = true) @RequestParam Integer ticketId) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        try {
            CrmCustomerServiceAgent agent = crmCustomerServiceAgentService.assignTicketToAgent(agentId, ticketId);
            return ApiResponse.success("工单分配成功", agent);
        } catch (Exception e) {
            return ApiResponse.error(500, "分配工单失败：" + e.getMessage());
        }
    }

    @Operation(summary = "获取客服统计", description = "获取指定客服人员的详细统计数据")
    @GetMapping("/{agentId}/stats")
    public ApiResponse<Map<String, Object>> getAgentStats(
            @Parameter(description = "客服人员 ID", required = true) @PathVariable Integer agentId) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        Map<String, Object> stats = crmCustomerServiceAgentService.getAgentStatistics();
        stats.put("agentId", agentId);
        
        CrmCustomerServiceAgent agent = crmCustomerServiceAgentService.getAgentById(agentId);
        if (agent != null) {
            stats.put("agentName", agent.getName());
            stats.put("totalResolved", agent.getTotalResolved());
            stats.put("avgSatisfaction", agent.getAvgSatisfaction());
            stats.put("avgResponseTime", agent.getAvgResponseTime());
            stats.put("currentTickets", agent.getCurrentTickets());
        }
        
        return ApiResponse.success(stats);
    }
}
