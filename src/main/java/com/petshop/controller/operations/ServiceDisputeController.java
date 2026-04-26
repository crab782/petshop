package com.petshop.controller.operations;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.DisputeProcess;
import com.petshop.entity.ServiceDispute;
import com.petshop.service.operations.ServiceDisputeService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

/**
 * 服务纠纷管理 Controller
 * 提供纠纷处理的全流程管理：分配、审核、协调、仲裁、商家回应等
 */
@RequiredArgsConstructor
@RestController
@RequestMapping("/api/admin/operations/service-dispute")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "服务纠纷管理", description = "服务纠纷处理、仲裁管理")
public class ServiceDisputeController {

    private final ServiceDisputeService serviceDisputeService;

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

    /**
     * 分配处理人
     */
    @PutMapping("/{id}/assign")
    @Operation(summary = "分配处理人", description = "为纠纷分配客服或仲裁员处理")
    public ApiResponse<String> assignHandler(
            @Parameter(description = "纠纷 ID") @PathVariable Long id,
            @Parameter(description = "处理人 ID") @RequestParam Long handlerId,
            @Parameter(description = "处理人姓名") @RequestParam String handlerName,
            @Parameter(description = "处理人类型：1-客服，2-仲裁员") @RequestParam Integer handlerType) {
        return serviceDisputeService.assignHandler(id, handlerId, handlerName, handlerType);
    }

    /**
     * 审核纠纷
     */
    @PutMapping("/{id}/audit")
    @Operation(summary = "审核纠纷", description = "平台管理员审核纠纷申请")
    public ApiResponse<String> auditDispute(
            @Parameter(description = "纠纷 ID") @PathVariable Long id,
            @Parameter(description = "审核人 ID") @RequestParam Long auditorId,
            @Parameter(description = "审核结果：1-通过，2-驳回") @RequestParam Integer auditResult,
            @Parameter(description = "审核意见") @RequestParam String auditOpinion) {
        return serviceDisputeService.auditDispute(id, auditorId, auditResult, auditOpinion);
    }

    /**
     * 协调纠纷
     */
    @PutMapping("/{id}/mediate")
    @Operation(summary = "协调纠纷", description = "平台客服协调双方的纠纷")
    public ApiResponse<String> mediateDispute(
            @Parameter(description = "纠纷 ID") @PathVariable Long id,
            @Parameter(description = "处理人 ID") @RequestParam Long handlerId,
            @Parameter(description = "协调结果：1-协商成功，2-协商失败") @RequestParam Integer mediationResult,
            @Parameter(description = "协调意见") @RequestParam String mediationOpinion,
            @Parameter(description = "退款金额") @RequestParam(required = false) BigDecimal refundAmount) {
        return serviceDisputeService.mediateDispute(id, handlerId, mediationResult, mediationOpinion, refundAmount);
    }

    /**
     * 仲裁纠纷
     */
    @PutMapping("/{id}/arbitrate")
    @Operation(summary = "仲裁纠纷", description = "平台仲裁员对纠纷进行最终仲裁")
    public ApiResponse<String> arbitrateDispute(
            @Parameter(description = "纠纷 ID") @PathVariable Long id,
            @Parameter(description = "仲裁员 ID") @RequestParam Long arbitratorId,
            @Parameter(description = "仲裁结果：1-支持用户，2-支持商家，3-部分支持") @RequestParam Integer arbitrationResult,
            @Parameter(description = "仲裁意见") @RequestParam String arbitrationOpinion,
            @Parameter(description = "退款金额") @RequestParam(required = false) BigDecimal refundAmount,
            @Parameter(description = "赔偿金额") @RequestParam(required = false) BigDecimal compensationAmount) {
        return serviceDisputeService.arbitrateDispute(id, arbitratorId, arbitrationResult, arbitrationOpinion, refundAmount, compensationAmount);
    }

    /**
     * 商家回应纠纷
     */
    @PutMapping("/{id}/merchant-response")
    @Operation(summary = "商家回应纠纷", description = "商家对用户的纠纷申请进行回应")
    public ApiResponse<String> merchantResponse(
            @Parameter(description = "纠纷 ID") @PathVariable Long id,
            @Parameter(description = "商家 ID") @RequestParam Long merchantId,
            @Parameter(description = "回应内容") @RequestParam String response,
            @Parameter(description = "回应附件（JSON 数组）") @RequestParam(required = false) String responseAttachments) {
        return serviceDisputeService.merchantResponse(id, merchantId, response, responseAttachments);
    }

    /**
     * 用户确认处理结果
     */
    @PutMapping("/{id}/confirm")
    @Operation(summary = "用户确认处理结果", description = "用户对纠纷处理结果进行确认和评分")
    public ApiResponse<String> confirmResult(
            @Parameter(description = "纠纷 ID") @PathVariable Long id,
            @Parameter(description = "用户 ID") @RequestParam Long userId,
            @Parameter(description = "满意度（1-5）") @RequestParam Integer satisfaction) {
        return serviceDisputeService.confirmResult(id, userId, satisfaction);
    }

    /**
     * 关闭纠纷
     */
    @PutMapping("/{id}/close")
    @Operation(summary = "关闭纠纷", description = "关闭已处理的纠纷记录")
    public ApiResponse<String> closeDispute(
            @Parameter(description = "纠纷 ID") @PathVariable Long id,
            @Parameter(description = "操作人 ID") @RequestParam Long operatorId,
            @Parameter(description = "关闭原因") @RequestParam String closeReason) {
        return serviceDisputeService.closeDispute(id, operatorId, closeReason);
    }

    /**
     * 批量分配处理人
     */
    @PutMapping("/batch-assign")
    @Operation(summary = "批量分配处理人", description = "批量为多个纠纷分配同一个处理人")
    public ApiResponse<String> batchAssignHandler(
            @Parameter(description = "纠纷 ID 列表") @RequestBody List<Long> ids,
            @Parameter(description = "处理人 ID") @RequestParam Long handlerId,
            @Parameter(description = "处理人姓名") @RequestParam String handlerName) {
        return serviceDisputeService.batchAssignHandler(ids, handlerId, handlerName);
    }

    /**
     * 查询商家纠纷列表
     */
    @GetMapping("/merchant/{merchantId}")
    @Operation(summary = "查询商家纠纷列表", description = "获取指定商家的所有纠纷")
    public ApiResponse<List<ServiceDispute>> getMerchantDisputes(
            @Parameter(description = "商家 ID") @PathVariable Long merchantId,
            @Parameter(description = "纠纷状态") @RequestParam(required = false) Integer status) {
        return serviceDisputeService.getMerchantDisputes(merchantId, status);
    }

    /**
     * 查询用户纠纷列表
     */
    @GetMapping("/user/{userId}")
    @Operation(summary = "查询用户纠纷列表", description = "获取指定用户的所有纠纷")
    public ApiResponse<List<ServiceDispute>> getUserDisputes(
            @Parameter(description = "用户 ID") @PathVariable Long userId,
            @Parameter(description = "纠纷状态") @RequestParam(required = false) Integer status) {
        return serviceDisputeService.getUserDisputes(userId, status);
    }
}
