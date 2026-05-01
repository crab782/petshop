package com.petshop.controller.admin;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.oa.ApprovalActionDTO;
import com.petshop.dto.oa.ApprovalDTO;
import com.petshop.dto.oa.ApprovalInstanceDTO;
import com.petshop.dto.oa.ApprovalProcessDTO;
import com.petshop.dto.oa.ApprovalProcessRequest;
import com.petshop.dto.oa.CreateApprovalRequest;
import com.petshop.service.OaApprovalInstanceService;
import com.petshop.service.OaApprovalProcessService;
import com.petshop.service.OaApprovalService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 平台端审批流程控制器
 * 提供审批流程定义管理、审批实例管理、审批操作等功能
 */
@Tag(name = "平台端审批管理", description = "平台端 OA 审批管理相关接口")
@RestController
@RequestMapping("/api/admin/oa/approval")
@PreAuthorize("hasRole('ADMIN')")
public class OaApprovalController {

    private final OaApprovalProcessService processService;
    private final OaApprovalInstanceService instanceService;
    private final OaApprovalService approvalService;

    public OaApprovalController(OaApprovalProcessService processService,
                                OaApprovalInstanceService instanceService,
                                OaApprovalService approvalService) {
        this.processService = processService;
        this.instanceService = instanceService;
        this.approvalService = approvalService;
    }

    // ==================== 审批流程定义管理接口 ====================

    /**
     * 创建审批流程定义
     *
     * @param request 审批流程创建请求
     * @return 流程定义 ID
     */
    @Operation(summary = "创建审批流程", description = "创建新的审批流程定义，包含流程名称、类型、节点配置等")
    @PostMapping("/process")
    public ResponseEntity<ApiResponse<Integer>> createProcess(
            @Valid @RequestBody @Parameter(description = "审批流程创建请求") ApprovalProcessRequest request) {
        Integer processId = processService.createProcess(request, 0);
        return ResponseEntity.ok(ApiResponse.success("审批流程创建成功", processId));
    }

    /**
     * 更新审批流程定义
     *
     * @param id 流程定义 ID
     * @param request 审批流程更新请求
     * @return 是否更新成功
     */
    @Operation(summary = "更新审批流程", description = "更新审批流程定义信息，包括流程名称、节点配置等")
    @PutMapping("/process/{id}")
    public ResponseEntity<ApiResponse<Boolean>> updateProcess(
            @PathVariable @Parameter(description = "流程定义 ID") Integer id,
            @Valid @RequestBody @Parameter(description = "审批流程更新请求") ApprovalProcessRequest request) {
        boolean result = processService.updateProcess(id, request, 0);
        return ResponseEntity.ok(ApiResponse.success("审批流程更新成功", result));
    }

    /**
     * 删除审批流程定义
     *
     * @param id 流程定义 ID
     * @return 是否删除成功
     */
    @Operation(summary = "删除审批流程", description = "删除审批流程定义，谨慎操作")
    @DeleteMapping("/process/{id}")
    public ResponseEntity<ApiResponse<Boolean>> deleteProcess(
            @PathVariable @Parameter(description = "流程定义 ID") Integer id) {
        boolean result = processService.deleteProcess(id);
        return ResponseEntity.ok(ApiResponse.success("审批流程删除成功", result));
    }

    /**
     * 获取审批流程列表
     *
     * @param type 审批类型（可选）
     * @param active 是否只查询启用的流程（可选）
     * @return 审批流程列表
     */
    @Operation(summary = "获取审批流程列表", description = "获取审批流程定义列表，支持按类型和状态筛选")
    @GetMapping("/process/list")
    public ResponseEntity<ApiResponse<List<ApprovalProcessDTO>>> getProcessList(
            @RequestParam(required = false) @Parameter(description = "审批类型") String type,
            @RequestParam(required = false) @Parameter(description = "是否只查询启用的流程") Boolean active) {
        List<ApprovalProcessDTO> processes;
        if (active != null && active) {
            processes = processService.getAllActiveProcesses();
        } else if (type != null) {
            processes = processService.getProcessesByType(type);
        } else {
            processes = processService.getAllProcesses();
        }
        return ResponseEntity.ok(ApiResponse.success(processes));
    }

    // ==================== 审批实例管理接口 ====================

    /**
     * 创建审批实例
     *
     * @param request 审批创建请求
     * @return 审批实例 ID
     */
    @Operation(summary = "创建审批实例", description = "发起新的审批流程，创建审批实例")
    @PostMapping("/instance")
    public ResponseEntity<ApiResponse<Integer>> createInstance(
            @Valid @RequestBody @Parameter(description = "审批创建请求") CreateApprovalRequest request) {
        Integer instanceId = approvalService.createApproval(request, 0, 0);
        return ResponseEntity.ok(ApiResponse.success("审批实例创建成功", instanceId));
    }

    /**
     * 获取审批实例列表
     *
     * @param status 实例状态（可选）
     * @param type 审批类型（可选）
     * @return 审批实例列表
     */
    @Operation(summary = "获取审批实例列表", description = "获取审批流程实例列表，支持按状态和类型筛选")
    @GetMapping("/instance/list")
    public ResponseEntity<ApiResponse<List<ApprovalDTO>>> getInstanceList(
            @RequestParam(required = false) @Parameter(description = "实例状态") String status,
            @RequestParam(required = false) @Parameter(description = "审批类型") String type) {
        List<ApprovalDTO> instances = approvalService.getMyApprovals(null, 0, status);
        return ResponseEntity.ok(ApiResponse.success(instances));
    }

    // ==================== 审批操作接口 ====================

    /**
     * 审批通过
     *
     * @param actionDTO 审批操作请求
     * @return 是否审批成功
     */
    @Operation(summary = "审批通过", description = "对审批实例进行审批通过操作")
    @PostMapping("/action/approve")
    public ResponseEntity<ApiResponse<Boolean>> approve(
            @Valid @RequestBody @Parameter(description = "审批操作请求") ApprovalActionDTO actionDTO) {
        boolean result = instanceService.approve(actionDTO.getApprovalId(), 0, actionDTO.getOpinion());
        return ResponseEntity.ok(ApiResponse.success("审批通过成功", result));
    }

    /**
     * 审批拒绝
     *
     * @param actionDTO 审批操作请求
     * @return 是否审批成功
     */
    @Operation(summary = "审批拒绝", description = "对审批实例进行审批拒绝操作")
    @PostMapping("/action/reject")
    public ResponseEntity<ApiResponse<Boolean>> reject(
            @Valid @RequestBody @Parameter(description = "审批操作请求") ApprovalActionDTO actionDTO) {
        boolean result = instanceService.reject(actionDTO.getApprovalId(), 0, actionDTO.getOpinion());
        return ResponseEntity.ok(ApiResponse.success("审批拒绝成功", result));
    }

    // ==================== 我的待办/已办接口 ====================

    /**
     * 获取我的待办审批
     *
     * @return 待办审批列表
     */
    @Operation(summary = "我的待办", description = "获取当前用户待审批的审批实例列表")
    @GetMapping("/todo")
    public ResponseEntity<ApiResponse<List<ApprovalInstanceDTO>>> getTodoList() {
        List<ApprovalInstanceDTO> instances = instanceService.getPendingInstancesForUser(0);
        return ResponseEntity.ok(ApiResponse.success(instances));
    }

    /**
     * 获取我的已办审批
     *
     * @return 已办审批列表
     */
    @Operation(summary = "我的已办", description = "获取当前用户已审批的审批实例列表")
    @GetMapping("/done")
    public ResponseEntity<ApiResponse<List<ApprovalInstanceDTO>>> getDoneList() {
        List<ApprovalInstanceDTO> instances = instanceService.getMyInstances(0);
        return ResponseEntity.ok(ApiResponse.success(instances));
    }

    // ==================== 审批统计接口 ====================

    /**
     * 获取审批统计信息
     *
     * @return 审批统计信息
     */
    @Operation(summary = "获取审批统计", description = "获取当前用户的审批统计信息，包括待办、已办数量等")
    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getApprovalStats() {
        int[] stats = instanceService.getApprovalStats(0);
        Map<String, Object> result = new HashMap<>();
        result.put("pendingCount", stats[0]);
        result.put("approvedCount", stats[1]);
        result.put("createdCount", stats[2]);
        return ResponseEntity.ok(ApiResponse.success(result));
    }
}
