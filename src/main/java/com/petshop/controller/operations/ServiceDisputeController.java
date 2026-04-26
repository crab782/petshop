package com.petshop.controller.operations;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.DisputeProcess;
import com.petshop.entity.ServiceDispute;
import com.petshop.service.operations.ServiceDisputeService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * 服务纠纷管理 Controller
 */
@RestController
@RequestMapping("/api/admin/operations/service-dispute")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "服务纠纷管理", description = "服务纠纷处理、仲裁管理")
public class ServiceDisputeController {

    @Autowired
    private ServiceDisputeService serviceDisputeService;

    /**
     * 分页查询服务纠纷列表
     */
    @GetMapping("/list")
    @Operation(summary = "分页查询服务纠纷列表", description = "支持按商家、用户、状态、类型筛选")
    public ApiResponse<Map<String, Object>> getList(
            @Parameter(description = "商家 ID") @RequestParam(required = false) Long merchantId,
            @Parameter(description = "用户 ID") @RequestParam(required = false) Long userId,
            @Parameter(description = "纠纷状态：0-待处理，1-处理中，2-已协商，3-已仲裁，4-已完成，5-已取消") @RequestParam(required = false) Integer status,
            @Parameter(description = "纠纷类型：1-服务质量，2-服务时间，3-服务价格，4-服务态度，5-其他") @RequestParam(required = false) Integer disputeType,
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") Integer pageNum,
            @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") Integer pageSize) {
        return serviceDisputeService.getServiceDisputePage(merchantId, userId, status, disputeType, pageNum, pageSize);
    }

    /**
     * 查询服务纠纷详情
     */
    @GetMapping("/{id}")
    @Operation(summary = "查询服务纠纷详情", description = "根据纠纷 ID 查询详细信息")
    public ApiResponse<ServiceDispute> getDetail(
            @Parameter(description = "纠纷 ID") @PathVariable Long id) {
        return serviceDisputeService.getServiceDisputeDetail(id);
    }

    /**
     * 创建服务纠纷记录
     */
    @PostMapping("/create")
    @Operation(summary = "创建服务纠纷记录", description = "新增服务纠纷")
    public ApiResponse<ServiceDispute> create(
            @Parameter(description = "服务纠纷信息") @RequestBody ServiceDispute serviceDispute) {
        return serviceDisputeService.createServiceDispute(serviceDispute);
    }

    /**
     * 更新服务纠纷
     */
    @PutMapping("/update")
    @Operation(summary = "更新服务纠纷", description = "修改服务纠纷信息")
    public ApiResponse<String> update(
            @Parameter(description = "服务纠纷信息") @RequestBody ServiceDispute serviceDispute) {
        return serviceDisputeService.updateServiceDispute(serviceDispute);
    }

    /**
     * 删除服务纠纷
     */
    @DeleteMapping("/{id}")
    @Operation(summary = "删除服务纠纷", description = "删除已完成的纠纷记录")
    public ApiResponse<String> delete(
            @Parameter(description = "纠纷 ID") @PathVariable Long id) {
        return serviceDisputeService.deleteServiceDispute(id);
    }

    /**
     * 受理纠纷
     */
    @PutMapping("/{id}/accept")
    @Operation(summary = "受理纠纷", description = "平台客服受理纠纷")
    public ApiResponse<String> accept(
            @Parameter(description = "纠纷 ID") @PathVariable Long id,
            @Parameter(description = "处理人 ID") @RequestParam Long handlerId,
            @Parameter(description = "处理意见") @RequestParam(required = false) String opinion) {
        return serviceDisputeService.acceptDispute(id, handlerId, opinion);
    }

    /**
     * 处理纠纷
     */
    @PutMapping("/{id}/handle")
    @Operation(summary = "处理纠纷", description = "平台仲裁员处理纠纷")
    public ApiResponse<String> handle(
            @Parameter(description = "纠纷 ID") @PathVariable Long id,
            @Parameter(description = "处理人 ID") @RequestParam Long handlerId,
            @Parameter(description = "处理结果：1-协商成功，2-仲裁成功，3-仲裁失败") @RequestParam Integer result,
            @Parameter(description = "退款金额") @RequestParam(required = false) java.math.BigDecimal refundAmount,
            @Parameter(description = "赔偿金额") @RequestParam(required = false) java.math.BigDecimal compensationAmount,
            @Parameter(description = "处理说明") @RequestParam String description) {
        return serviceDisputeService.handleDispute(id, handlerId, result, refundAmount, compensationAmount, description);
    }

    /**
     * 取消纠纷
     */
    @PutMapping("/{id}/cancel")
    @Operation(summary = "取消纠纷", description = "用户撤回纠纷申请")
    public ApiResponse<String> cancel(
            @Parameter(description = "纠纷 ID") @PathVariable Long id,
            @Parameter(description = "用户 ID") @RequestParam Long userId,
            @Parameter(description = "取消原因") @RequestParam String reason) {
        return serviceDisputeService.cancelDispute(id, userId, reason);
    }

    /**
     * 添加处理流程记录
     */
    @PostMapping("/process")
    @Operation(summary = "添加处理流程记录", description = "记录纠纷处理过程")
    public ApiResponse<String> addProcess(
            @Parameter(description = "处理流程信息") @RequestBody DisputeProcess disputeProcess) {
        return serviceDisputeService.addProcessRecord(disputeProcess);
    }

    /**
     * 查询纠纷处理流程
     */
    @GetMapping("/{id}/process")
    @Operation(summary = "查询纠纷处理流程", description = "获取纠纷的完整处理流程")
    public ApiResponse<List<DisputeProcess>> getProcess(
            @Parameter(description = "纠纷 ID") @PathVariable Long id) {
        return serviceDisputeService.getProcessRecords(id);
    }

    /**
     * 查询待处理纠纷
     */
    @GetMapping("/pending")
    @Operation(summary = "查询待处理纠纷", description = "获取所有待处理的纠纷")
    public ApiResponse<List<ServiceDispute>> getPending() {
        return serviceDisputeService.getPendingDisputes();
    }

    /**
     * 统计纠纷数据
     */
    @GetMapping("/statistics")
    @Operation(summary = "统计纠纷数据", description = "统计纠纷处理情况")
    public ApiResponse<Map<String, Object>> getStatistics(
            @Parameter(description = "商家 ID") @RequestParam(required = false) Long merchantId) {
        return serviceDisputeService.getDisputeStatistics(merchantId);
    }
}
