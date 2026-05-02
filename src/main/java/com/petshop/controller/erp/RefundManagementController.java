package com.petshop.controller.erp;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.finance.RefundManagement;
import com.petshop.service.erp.finance.RefundManagementService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/erp/refund-management")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "退款管理", description = "平台退款审核、处理管理")
public class RefundManagementController {

    @Autowired
    private RefundManagementService refundManagementService;

    @GetMapping("/list")
    @Operation(summary = "分页查询退款列表", description = "支持按订单 ID、退款状态、退款类型筛选")
    public ApiResponse<Map<String, Object>> getList(
            @Parameter(description = "订单 ID") @RequestParam(required = false) Long orderId,
            @Parameter(description = "退款状态") @RequestParam(required = false) Integer refundStatus,
            @Parameter(description = "退款类型") @RequestParam(required = false) Integer refundType,
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") Integer pageNum,
            @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") Integer pageSize) {
        return refundManagementService.getRefundPage(orderId, refundStatus, refundType, pageNum, pageSize);
    }

    @GetMapping("/{id}")
    @Operation(summary = "查询退款详情", description = "根据退款 ID 查询详细信息")
    public ApiResponse<RefundManagement> getDetail(
            @Parameter(description = "退款 ID") @PathVariable Long id) {
        return refundManagementService.getRefundDetail(id);
    }

    @PostMapping("/create")
    @Operation(summary = "创建退款记录", description = "新增退款申请")
    public ApiResponse<RefundManagement> create(
            @Parameter(description = "退款管理信息") @RequestBody RefundManagement refundManagement) {
        return refundManagementService.createRefund(refundManagement);
    }

    @PutMapping("/update")
    @Operation(summary = "更新退款记录", description = "修改退款管理信息")
    public ApiResponse<RefundManagement> update(
            @Parameter(description = "退款管理信息") @RequestBody RefundManagement refundManagement) {
        RefundManagement updated = refundManagementService.updateById(refundManagement) ? refundManagement : null;
        return ApiResponse.success(updated);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "删除退款记录", description = "删除指定的退款记录")
    public ApiResponse<String> delete(
            @Parameter(description = "退款 ID") @PathVariable Long id) {
        boolean removed = refundManagementService.removeById(id);
        return ApiResponse.success(removed ? "删除成功" : "删除失败");
    }

    @PutMapping("/{id}/approve")
    @Operation(summary = "审核通过退款", description = "审核通过退款申请")
    public ApiResponse<String> approve(
            @Parameter(description = "退款 ID") @PathVariable Long id,
            @Parameter(description = "审核意见") @RequestParam String opinion) {
        return refundManagementService.auditRefund(id, true, opinion);
    }

    @PutMapping("/{id}/reject")
    @Operation(summary = "审核拒绝退款", description = "审核驳回退款申请")
    public ApiResponse<String> reject(
            @Parameter(description = "退款 ID") @PathVariable Long id,
            @Parameter(description = "拒绝原因") @RequestParam String reason) {
        return refundManagementService.rejectRefund(id, reason);
    }

    @PutMapping("/{id}/confirm")
    @Operation(summary = "确认退款", description = "确认退款操作")
    public ApiResponse<String> confirmRefund(
            @Parameter(description = "退款 ID") @PathVariable Long id,
            @Parameter(description = "交易流水号") @RequestParam(required = false) String transactionNo) {
        return refundManagementService.confirmRefund(id, transactionNo);
    }

    @GetMapping("/pending")
    @Operation(summary = "查询待处理退款列表", description = "获取所有待平台处理的退款申请")
    public ApiResponse<List<RefundManagement>> getPendingRefunds() {
        return refundManagementService.getPendingRefunds();
    }
}
