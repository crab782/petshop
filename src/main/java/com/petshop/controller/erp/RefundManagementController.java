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

/**
 * 退款管理 Controller
 */
@RestController
@RequestMapping("/api/admin/erp/refund-management")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "退款管理", description = "平台退款审核、处理管理")
public class RefundManagementController {

    @Autowired
    private RefundManagementService refundManagementService;

    /**
     * 分页查询退款列表
     */
    @GetMapping("/list")
    @Operation(summary = "分页查询退款列表", description = "支持按订单 ID、退款状态、退款类型筛选")
    public ApiResponse<Map<String, Object>> getList(
            @Parameter(description = "订单 ID") @RequestParam(required = false) Long orderId,
            @Parameter(description = "订单类型：1-服务订单，2-商品订单") @RequestParam(required = false) Integer orderType,
            @Parameter(description = "退款类型：1-仅退款，2-退货退款") @RequestParam(required = false) Integer refundType,
            @Parameter(description = "退款状态：0-待审核，1-审核中，2-审核通过，3-审核驳回，4-已退款，5-已取消") @RequestParam(required = false) Integer refundStatus,
            @Parameter(description = "平台介入状态：0-未介入，1-介入中，2-已处理") @RequestParam(required = false) Integer platformIntervention,
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") Integer pageNum,
            @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") Integer pageSize) {
        return refundManagementService.getRefundManagementPage(orderId, orderType, refundType, refundStatus, platformIntervention, pageNum, pageSize);
    }

    /**
     * 查询退款详情
     */
    @GetMapping("/{id}")
    @Operation(summary = "查询退款详情", description = "根据退款 ID 查询详细信息")
    public ApiResponse<RefundManagement> getDetail(
            @Parameter(description = "退款 ID") @PathVariable Long id) {
        return refundManagementService.getRefundManagementDetail(id);
    }

    /**
     * 创建退款记录
     */
    @PostMapping("/create")
    @Operation(summary = "创建退款记录", description = "新增退款申请")
    public ApiResponse<RefundManagement> create(
            @Parameter(description = "退款管理信息") @RequestBody RefundManagement refundManagement) {
        return refundManagementService.createRefundManagement(refundManagement);
    }

    /**
     * 更新退款记录
     */
    @PutMapping("/update")
    @Operation(summary = "更新退款记录", description = "修改退款管理信息")
    public ApiResponse<RefundManagement> update(
            @Parameter(description = "退款管理信息") @RequestBody RefundManagement refundManagement) {
        return refundManagementService.updateRefundManagement(refundManagement);
    }

    /**
     * 删除退款记录
     */
    @DeleteMapping("/{id}")
    @Operation(summary = "删除退款记录", description = "删除指定的退款记录")
    public ApiResponse<String> delete(
            @Parameter(description = "退款 ID") @PathVariable Long id) {
        return refundManagementService.deleteRefundManagement(id);
    }

    /**
     * 平台审核通过
     */
    @PutMapping("/{id}/approve")
    @Operation(summary = "平台审核通过", description = "平台审核通过退款申请")
    public ApiResponse<String> approve(
            @Parameter(description = "退款 ID") @PathVariable Long id,
            @Parameter(description = "平台处理意见") @RequestParam String opinion) {
        return refundManagementService.platformApprove(id, opinion);
    }

    /**
     * 平台审核拒绝
     */
    @PutMapping("/{id}/reject")
    @Operation(summary = "平台审核拒绝", description = "平台审核驳回退款申请")
    public ApiResponse<String> reject(
            @Parameter(description = "退款 ID") @PathVariable Long id,
            @Parameter(description = "拒绝原因") @RequestParam String reason) {
        return refundManagementService.platformReject(id, reason);
    }

    /**
     * 平台介入处理
     */
    @PutMapping("/{id}/intervene")
    @Operation(summary = "平台介入处理", description = "平台介入处理退款纠纷")
    public ApiResponse<String> intervene(
            @Parameter(description = "退款 ID") @PathVariable Long id,
            @Parameter(description = "平台处理意见") @RequestParam String opinion) {
        return refundManagementService.platformIntervene(id, opinion);
    }

    /**
     * 执行退款
     */
    @PutMapping("/{id}/execute")
    @Operation(summary = "执行退款", description = "执行退款操作")
    public ApiResponse<String> executeRefund(
            @Parameter(description = "退款 ID") @PathVariable Long id) {
        return refundManagementService.executeRefund(id);
    }

    /**
     * 查询待处理退款列表
     */
    @GetMapping("/pending")
    @Operation(summary = "查询待处理退款列表", description = "获取所有待平台处理的退款申请")
    public ApiResponse<List<RefundManagement>> getPendingRefunds() {
        return refundManagementService.getPendingRefunds();
    }

    /**
     * 统计退款数据
     */
    @GetMapping("/statistics")
    @Operation(summary = "统计退款数据", description = "统计退款申请数据")
    public ApiResponse<Map<String, Object>> getStatistics() {
        return refundManagementService.getRefundStatistics();
    }
}
