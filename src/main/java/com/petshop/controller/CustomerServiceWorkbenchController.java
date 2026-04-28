package com.petshop.controller;

import com.petshop.dto.AgentLoginRequest;
import com.petshop.dto.CustomerServiceQualityCheckRequest;
import com.petshop.dto.SessionAssignRequest;
import com.petshop.dto.response.ApiResponse;
import com.petshop.entity.CustomerServiceSession;
import com.petshop.service.CustomerServiceWorkbenchService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;

@Tag(name = "人工客服工作台", description = "人工客服工作台相关接口")
@RestController
@RequestMapping("/api/v1/workbench")
public class CustomerServiceWorkbenchController {

    @Autowired
    private CustomerServiceWorkbenchService workbenchService;

    @Operation(summary = "客服登录", description = "客服人员登录工作台")
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<Map<String, Object>>> agentLogin(
            @Parameter(description = "登录请求") @Valid @RequestBody AgentLoginRequest request) {
        Map<String, Object> result = workbenchService.agentLogin(request);
        return ResponseEntity.ok(ApiResponse.success("登录成功", result));
    }

    @Operation(summary = "获取待处理会话", description = "获取客服的待处理会话列表")
    @GetMapping("/pending-sessions/{agentId}")
    public ResponseEntity<ApiResponse<List<CustomerServiceSession>>> getPendingSessions(
            @Parameter(description = "客服ID") @PathVariable Long agentId) {
        List<CustomerServiceSession> sessions = workbenchService.getPendingSessions(agentId);
        return ResponseEntity.ok(ApiResponse.success(sessions));
    }

    @Operation(summary = "分配会话", description = "将等待中的会话分配给指定客服")
    @PostMapping("/assign")
    public ResponseEntity<ApiResponse<Boolean>> assignSession(
            @Parameter(description = "分配请求") @Valid @RequestBody SessionAssignRequest request,
            @Parameter(description = "操作人ID") @RequestParam Long operatorId) {
        boolean result = workbenchService.assignSession(request, operatorId);
        return ResponseEntity.ok(ApiResponse.success(result ? "分配成功" : "分配失败", result));
    }

    @Operation(summary = "接手会话", description = "客服主动接手会话")
    @PostMapping("/take-over/{sessionId}")
    public ResponseEntity<ApiResponse<Boolean>> takeOverSession(
            @Parameter(description = "会话ID") @PathVariable Long sessionId,
            @Parameter(description = "客服ID") @RequestParam Long agentId,
            @Parameter(description = "客服姓名") @RequestParam(required = false) String agentName) {
        boolean result = workbenchService.takeOverSession(sessionId, agentId, agentName);
        return ResponseEntity.ok(ApiResponse.success(result ? "接手成功" : "接手失败", result));
    }

    @Operation(summary = "记录通话", description = "记录会话的通话录音信息")
    @PostMapping("/record-call")
    public ResponseEntity<ApiResponse<Boolean>> recordCall(
            @Parameter(description = "会话ID") @RequestParam Long sessionId,
            @Parameter(description = "录音URL") @RequestParam String recordingUrl,
            @Parameter(description = "通话时长(秒)") @RequestParam Integer duration) {
        boolean result = workbenchService.recordCall(sessionId, recordingUrl, duration);
        return ResponseEntity.ok(ApiResponse.success(result ? "记录成功" : "记录失败", result));
    }

    @Operation(summary = "质检评分", description = "对客服会话进行质检评分")
    @PostMapping("/quality-check")
    public ResponseEntity<ApiResponse<Boolean>> performQualityCheck(
            @Parameter(description = "质检请求") @Valid @RequestBody CustomerServiceQualityCheckRequest request) {
        boolean result = workbenchService.performQualityCheck(request.getSessionId(), request);
        return ResponseEntity.ok(ApiResponse.success(result ? "质检成功" : "质检失败", result));
    }

    @Operation(summary = "获取会话详情", description = "根据ID获取会话详情")
    @GetMapping("/sessions/{sessionId}")
    public ResponseEntity<ApiResponse<CustomerServiceSession>> getSession(
            @Parameter(description = "会话ID") @PathVariable Long sessionId) {
        CustomerServiceSession session = workbenchService.getSessionById(sessionId);
        return ResponseEntity.ok(ApiResponse.success(session));
    }

    @Operation(summary = "获取客服的会话列表", description = "获取指定客服的所有会话")
    @GetMapping("/sessions/agent/{agentId}")
    public ResponseEntity<ApiResponse<List<CustomerServiceSession>>> getSessionsByAgent(
            @Parameter(description = "客服ID") @PathVariable Long agentId) {
        List<CustomerServiceSession> sessions = workbenchService.getSessionsByAgent(agentId);
        return ResponseEntity.ok(ApiResponse.success(sessions));
    }

    @Operation(summary = "获取用户的会话列表", description = "获取指定用户的所有会话")
    @GetMapping("/sessions/user/{userId}")
    public ResponseEntity<ApiResponse<List<CustomerServiceSession>>> getSessionsByUser(
            @Parameter(description = "用户ID") @PathVariable Long userId) {
        List<CustomerServiceSession> sessions = workbenchService.getSessionsByUser(userId);
        return ResponseEntity.ok(ApiResponse.success(sessions));
    }

    @Operation(summary = "获取商家的会话列表", description = "获取指定商家的所有会话")
    @GetMapping("/sessions/merchant/{merchantId}")
    public ResponseEntity<ApiResponse<List<CustomerServiceSession>>> getSessionsByMerchant(
            @Parameter(description = "商家ID") @PathVariable Long merchantId) {
        List<CustomerServiceSession> sessions = workbenchService.getSessionsByMerchant(merchantId);
        return ResponseEntity.ok(ApiResponse.success(sessions));
    }

    @Operation(summary = "获取等待中的会话", description = "获取所有等待中的会话列表")
    @GetMapping("/waiting-sessions")
    public ResponseEntity<ApiResponse<List<CustomerServiceSession>>> getWaitingSessions() {
        List<CustomerServiceSession> sessions = workbenchService.getWaitingSessions();
        return ResponseEntity.ok(ApiResponse.success(sessions));
    }

    @Operation(summary = "获取活跃会话数量", description = "获取客服当前的活跃会话数量")
    @GetMapping("/active-count/{agentId}")
    public ResponseEntity<ApiResponse<Integer>> getActiveSessionCount(
            @Parameter(description = "客服ID") @PathVariable Long agentId) {
        int count = workbenchService.getActiveSessionCount(agentId);
        return ResponseEntity.ok(ApiResponse.success(count));
    }

    @Operation(summary = "获取客服统计", description = "获取客服的工作统计数据")
    @GetMapping("/statistics/{agentId}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAgentStatistics(
            @Parameter(description = "客服ID") @PathVariable Long agentId) {
        Map<String, Object> statistics = workbenchService.getAgentStatistics(agentId);
        return ResponseEntity.ok(ApiResponse.success(statistics));
    }

    @Operation(summary = "关闭会话", description = "关闭客服会话")
    @PostMapping("/close/{sessionId}")
    public ResponseEntity<ApiResponse<Boolean>> closeSession(
            @Parameter(description = "会话ID") @PathVariable Long sessionId,
            @Parameter(description = "解决方案") @RequestParam(required = false) String solution,
            @Parameter(description = "操作人ID") @RequestParam Long operatorId) {
        boolean result = workbenchService.closeSession(sessionId, solution, operatorId);
        return ResponseEntity.ok(ApiResponse.success(result ? "关闭成功" : "关闭失败", result));
    }

    @Operation(summary = "转接会话", description = "将会话转接给其他客服")
    @PostMapping("/transfer/{sessionId}")
    public ResponseEntity<ApiResponse<Boolean>> transferSession(
            @Parameter(description = "会话ID") @PathVariable Long sessionId,
            @Parameter(description = "目标客服ID") @RequestParam Long targetAgentId,
            @Parameter(description = "转接原因") @RequestParam(required = false) String transferReason,
            @Parameter(description = "操作人ID") @RequestParam Long operatorId) {
        boolean result = workbenchService.transferSession(sessionId, targetAgentId, transferReason, operatorId);
        return ResponseEntity.ok(ApiResponse.success(result ? "转接成功" : "转接失败", result));
    }
}
