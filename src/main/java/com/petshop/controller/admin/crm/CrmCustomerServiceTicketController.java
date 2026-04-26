package com.petshop.controller.admin.crm;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.PageResponse;
import com.petshop.entity.crm.CrmCustomerServiceTicket;
import com.petshop.service.crm.CrmCustomerServiceTicketService;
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

/**
 * 平台端 CRM 客服工单管理控制器
 * 提供工单列表、工单详情、分配工单、处理工单、更新状态等功能
 */
@Tag(name = "平台端 CRM - 客服工单管理", description = "平台管理员使用的 CRM 客服工单管理 API")
@RestController
@RequestMapping("/api/admin/crm/service/tickets")
@SecurityRequirement(name = "sessionAuth")
public class CrmCustomerServiceTicketController {

    @Autowired
    private CrmCustomerServiceTicketService crmCustomerServiceTicketService;

    private boolean isAdminAuthenticated() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.isAuthenticated()) {
            return authentication.getAuthorities().stream()
                    .anyMatch(auth -> auth.getAuthority().equals("ROLE_admin"));
        }
        return false;
    }

    @Operation(summary = "获取工单列表", description = "获取客服工单列表，支持分页、搜索、筛选")
    @GetMapping
    public ApiResponse<PageResponse<CrmCustomerServiceTicket>> getTickets(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") int page,
            @Parameter(description = "每页数量", example = "10") @RequestParam(defaultValue = "10") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "工单状态") @RequestParam(required = false) String status,
            @Parameter(description = "优先级") @RequestParam(required = false) String priority,
            @Parameter(description = "搜索关键字") @RequestParam(required = false) String keyword) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        Page<CrmCustomerServiceTicket> ticketPage = crmCustomerServiceTicketService.getTickets(page, size, status, priority, keyword);
        
        PageResponse<CrmCustomerServiceTicket> pageResponse = PageResponse.<CrmCustomerServiceTicket>builder()
                .data(ticketPage.getRecords())
                .total(ticketPage.getTotal())
                .page((int) ticketPage.getCurrent())
                .pageSize((int) ticketPage.getSize())
                .totalPages((int) ((ticketPage.getTotal() + size - 1) / size))
                .build();
        
        return ApiResponse.success(pageResponse);
    }

    @Operation(summary = "获取工单详情", description = "根据工单 ID 获取详细信息")
    @GetMapping("/{ticketId}")
    public ApiResponse<CrmCustomerServiceTicket> getTicketDetail(
            @Parameter(description = "工单 ID", required = true) @PathVariable Integer ticketId) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        CrmCustomerServiceTicket ticket = crmCustomerServiceTicketService.getTicketById(ticketId);
        if (ticket == null) {
            return ApiResponse.error(404, "工单不存在");
        }
        
        return ApiResponse.success(ticket);
    }

    @Operation(summary = "分配工单", description = "将工单分配给指定客服人员")
    @PostMapping("/assign")
    public ApiResponse<CrmCustomerServiceTicket> assignTicket(
            @Parameter(description = "工单 ID", required = true) @RequestParam Integer ticketId,
            @Parameter(description = "客服人员 ID", required = true) @RequestParam Integer agentId) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        try {
            CrmCustomerServiceTicket ticket = crmCustomerServiceTicketService.assignTicket(ticketId, agentId);
            return ApiResponse.success(ticket, "工单分配成功");
        } catch (Exception e) {
            return ApiResponse.error(500, "分配工单失败：" + e.getMessage());
        }
    }

    @Operation(summary = "处理工单", description = "处理客服工单并填写处理内容")
    @PutMapping("/{ticketId}/resolve")
    public ApiResponse<CrmCustomerServiceTicket> resolveTicket(
            @Parameter(description = "工单 ID", required = true) @PathVariable Integer ticketId,
            @Parameter(description = "处理内容", required = true) @RequestParam String responseContent) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        try {
            CrmCustomerServiceTicket ticket = crmCustomerServiceTicketService.resolveTicket(ticketId, responseContent);
            return ApiResponse.success(ticket, "工单处理成功");
        } catch (Exception e) {
            return ApiResponse.error(500, "处理工单失败：" + e.getMessage());
        }
    }

    @Operation(summary = "更新工单状态", description = "更新客服工单的状态")
    @PutMapping("/{ticketId}/status")
    public ApiResponse<CrmCustomerServiceTicket> updateTicketStatus(
            @Parameter(description = "工单 ID", required = true) @PathVariable Integer ticketId,
            @Parameter(description = "状态", required = true) @RequestParam String status) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        try {
            CrmCustomerServiceTicket ticket = crmCustomerServiceTicketService.updateTicketStatus(ticketId, status);
            return ApiResponse.success(ticket, "工单状态更新成功");
        } catch (Exception e) {
            return ApiResponse.error(500, "更新工单状态失败：" + e.getMessage());
        }
    }

    @Operation(summary = "创建工单", description = "创建新的客服工单")
    @PostMapping
    public ApiResponse<CrmCustomerServiceTicket> createTicket(
            @RequestBody CrmCustomerServiceTicket ticket) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        try {
            CrmCustomerServiceTicket createdTicket = crmCustomerServiceTicketService.createTicket(ticket);
            return ApiResponse.success(createdTicket, "工单创建成功");
        } catch (Exception e) {
            return ApiResponse.error(500, "创建工单失败：" + e.getMessage());
        }
    }

    @Operation(summary = "删除工单", description = "根据 ID 删除客服工单")
    @DeleteMapping("/{ticketId}")
    public ApiResponse<Boolean> deleteTicket(
            @Parameter(description = "工单 ID", required = true) @PathVariable Integer ticketId) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        try {
            crmCustomerServiceTicketService.deleteTicket(ticketId);
            return ApiResponse.success(true, "工单删除成功");
        } catch (Exception e) {
            return ApiResponse.error(500, "删除工单失败：" + e.getMessage());
        }
    }

    @Operation(summary = "批量删除工单", description = "批量删除客服工单")
    @DeleteMapping("/batch")
    public ApiResponse<Boolean> batchDeleteTickets(
            @Parameter(description = "工单 ID 列表", required = true) @RequestBody List<Integer> ids) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        try {
            crmCustomerServiceTicketService.batchDeleteTickets(ids);
            return ApiResponse.success(true, "批量删除工单成功");
        } catch (Exception e) {
            return ApiResponse.error(500, "批量删除工单失败：" + e.getMessage());
        }
    }

    @Operation(summary = "获取工单统计", description = "获取客服工单统计数据")
    @GetMapping("/statistics")
    public ApiResponse<Map<String, Object>> getTicketStatistics() {
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        Map<String, Object> statistics = crmCustomerServiceTicketService.getTicketStatistics();
        return ApiResponse.success(statistics);
    }

    @Operation(summary = "获取未分配工单", description = "获取所有未分配的工单列表")
    @GetMapping("/unassigned")
    public ApiResponse<List<CrmCustomerServiceTicket>> getUnassignedTickets() {
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        List<CrmCustomerServiceTicket> tickets = crmCustomerServiceTicketService.getUnassignedTickets();
        return ApiResponse.success(tickets);
    }

    @Operation(summary = "获取客服人员的工单", description = "获取指定客服人员的所有工单")
    @GetMapping("/agent/{agentId}")
    public ApiResponse<List<CrmCustomerServiceTicket>> getAgentTickets(
            @Parameter(description = "客服人员 ID", required = true) @PathVariable Integer agentId,
            @Parameter(description = "工单状态") @RequestParam(required = false) String status) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        List<CrmCustomerServiceTicket> tickets = crmCustomerServiceTicketService.getAgentTickets(agentId, status);
        return ApiResponse.success(tickets);
    }

    @Operation(summary = "添加满意度评价", description = "为已处理的工单添加满意度评价")
    @PostMapping("/{ticketId}/satisfaction")
    public ApiResponse<CrmCustomerServiceTicket> addSatisfaction(
            @Parameter(description = "工单 ID", required = true) @PathVariable Integer ticketId,
            @Parameter(description = "满意度评分", required = true) @RequestParam Integer score,
            @Parameter(description = "评价内容") @RequestParam(required = false) String comment) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        try {
            CrmCustomerServiceTicket ticket = crmCustomerServiceTicketService.addSatisfaction(ticketId, score, comment);
            return ApiResponse.success(ticket, "满意度评价成功");
        } catch (Exception e) {
            return ApiResponse.error(500, "添加满意度评价失败：" + e.getMessage());
        }
    }
}
