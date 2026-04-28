package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.TicketAssignRequest;
import com.petshop.dto.TicketCreateRequest;
import com.petshop.dto.TicketUpdateRequest;
import com.petshop.entity.Ticket;
import com.petshop.service.TicketService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Tag(name = "工单管理", description = "工单系统相关接口")
@RestController
@RequestMapping("/api/v1/tickets")
public class TicketController {

    private final TicketService ticketService;

    public TicketController(TicketService ticketService) {
        this.ticketService = ticketService;
    }

    private Long getCurrentMerchantId() {
        return 1L;
    }

    private Long getCurrentUserId() {
        return 1L;
    }

    private String getCurrentUserName() {
        return "当前用户";
    }

    @Operation(summary = "创建工单")
    @PostMapping
    public ResponseEntity<ApiResponse<Long>> createTicket(
            @Valid @RequestBody @Parameter(description = "工单创建请求") TicketCreateRequest request) {
        Long merchantId = getCurrentMerchantId();
        Long userId = getCurrentUserId();
        String userName = getCurrentUserName();

        Long ticketId = ticketService.createTicket(request, merchantId, userId, userName);
        return ResponseEntity.ok(ApiResponse.success(ticketId, "创建工单成功"));
    }

    @Operation(summary = "分配工单")
    @PutMapping("/{id}/assign")
    public ResponseEntity<ApiResponse<Boolean>> assignTicket(
            @PathVariable @Parameter(description = "工单ID") Long id,
            @Valid @RequestBody @Parameter(description = "分配请求") TicketAssignRequest request) {
        Long userId = getCurrentUserId();

        boolean result = ticketService.assignTicket(id, request, userId);
        return ResponseEntity.ok(ApiResponse.success(result, "分配工单成功"));
    }

    @Operation(summary = "更新工单状态")
    @PutMapping("/{id}/status")
    public ResponseEntity<ApiResponse<Boolean>> updateTicketStatus(
            @PathVariable @Parameter(description = "工单ID") Long id,
            @RequestBody @Parameter(description = "状态更新请求") Map<String, String> body) {
        Long userId = getCurrentUserId();
        String status = body.get("status");
        String solution = body.get("solution");

        if (status == null || status.isEmpty()) {
            return ResponseEntity.ok(ApiResponse.error(400, "状态不能为空"));
        }

        boolean result = ticketService.updateTicketStatus(id, status, solution, userId);
        return ResponseEntity.ok(ApiResponse.success(result, "更新状态成功"));
    }

    @Operation(summary = "获取工单详情")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Ticket>> getTicketById(
            @PathVariable @Parameter(description = "工单ID") Long id) {
        Ticket ticket = ticketService.getTicketById(id);
        return ResponseEntity.ok(ApiResponse.success(ticket));
    }

    @Operation(summary = "获取分配给我的工单")
    @GetMapping("/assignee/{assigneeId}")
    public ResponseEntity<ApiResponse<List<Ticket>>> getTicketsByAssignee(
            @PathVariable @Parameter(description = "分配人ID") Long assigneeId) {
        List<Ticket> tickets = ticketService.getTicketsByAssignee(assigneeId);
        return ResponseEntity.ok(ApiResponse.success(tickets));
    }

    @Operation(summary = "按状态查询工单")
    @GetMapping("/status/{status}")
    public ResponseEntity<ApiResponse<List<Ticket>>> getTicketsByStatus(
            @PathVariable @Parameter(description = "工单状态") String status) {
        List<Ticket> tickets = ticketService.getTicketsByStatus(status);
        return ResponseEntity.ok(ApiResponse.success(tickets));
    }

    @Operation(summary = "获取当前商家的工单列表")
    @GetMapping("/merchant")
    public ResponseEntity<ApiResponse<List<Ticket>>> getTicketsByMerchant() {
        Long merchantId = getCurrentMerchantId();
        List<Ticket> tickets = ticketService.getTicketsByMerchant(merchantId);
        return ResponseEntity.ok(ApiResponse.success(tickets));
    }

    @Operation(summary = "获取我创建的工单")
    @GetMapping("/my")
    public ResponseEntity<ApiResponse<List<Ticket>>> getMyTickets() {
        Long userId = getCurrentUserId();
        List<Ticket> tickets = ticketService.getTicketsByCreator(userId);
        return ResponseEntity.ok(ApiResponse.success(tickets));
    }

    @Operation(summary = "更新工单")
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Boolean>> updateTicket(
            @PathVariable @Parameter(description = "工单ID") Long id,
            @Valid @RequestBody @Parameter(description = "更新请求") TicketUpdateRequest request) {
        Long userId = getCurrentUserId();

        boolean result = ticketService.updateTicket(id, request, userId);
        return ResponseEntity.ok(ApiResponse.success(result, "更新工单成功"));
    }

    @Operation(summary = "删除工单")
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Boolean>> deleteTicket(
            @PathVariable @Parameter(description = "工单ID") Long id) {
        Long userId = getCurrentUserId();

        boolean result = ticketService.deleteTicket(id, userId);
        return ResponseEntity.ok(ApiResponse.success(result, "删除工单成功"));
    }

    @Operation(summary = "获取工单统计")
    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getTicketStats() {
        Long userId = getCurrentUserId();

        Map<String, Object> stats = new HashMap<>();
        stats.put("activeCount", ticketService.getActiveTicketCount(userId));
        stats.put("pendingCount", ticketService.getTicketsByStatus("pending").size());
        stats.put("inProgressCount", ticketService.getTicketsByStatus("in_progress").size());
        stats.put("resolvedCount", ticketService.getTicketsByStatus("resolved").size());
        stats.put("closedCount", ticketService.getTicketsByStatus("closed").size());

        return ResponseEntity.ok(ApiResponse.success(stats));
    }
}
