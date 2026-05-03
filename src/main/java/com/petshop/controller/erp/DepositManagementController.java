package com.petshop.controller.erp;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.finance.DepositManagement;
import com.petshop.service.erp.finance.DepositManagementService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * 保证金管理 Controller
 */
@RestController
@RequestMapping("/api/admin/erp/deposit-management")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "保证金管理", description = "商家保证金缴纳、退还、扣除管理")
public class DepositManagementController {

    @Autowired
    private DepositManagementService depositManagementService;

    /**
     * 分页查询保证金列表
     */
    @GetMapping("/list")
    @Operation(summary = "分页查询保证金列表", description = "支持按商家 ID、保证金类型、缴纳状态筛选")
    public ApiResponse<Map<String, Object>> getList(
            @Parameter(description = "商家 ID") @RequestParam(required = false) Long merchantId,
            @Parameter(description = "保证金类型：1-入驻保证金，2-活动保证金，3-其他保证金") @RequestParam(required = false) Integer depositType,
            @Parameter(description = "缴纳状态：0-未缴纳，1-部分缴纳，2-已缴纳，3-已退还，4-已扣除") @RequestParam(required = false) Integer paymentStatus,
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") Integer pageNum,
            @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") Integer pageSize) {
        return depositManagementService.getDepositManagementPage(merchantId, depositType, paymentStatus, pageNum, pageSize);
    }

    /**
     * 查询保证金详情
     */
    @GetMapping("/{id}")
    @Operation(summary = "查询保证金详情", description = "根据保证金 ID 查询详细信息")
    public ApiResponse<DepositManagement> getDetail(
            @Parameter(description = "保证金 ID") @PathVariable Long id) {
        return depositManagementService.getDepositManagementDetail(id);
    }

    /**
     * 创建保证金记录
     */
    @PostMapping("/create")
    @Operation(summary = "创建保证金记录", description = "新增保证金缴纳记录")
    public ApiResponse<DepositManagement> create(
            @Parameter(description = "保证金管理信息") @RequestBody DepositManagement depositManagement) {
        return depositManagementService.createDepositManagement(depositManagement);
    }

    /**
     * 更新保证金记录
     */
    @PutMapping("/update")
    @Operation(summary = "更新保证金记录", description = "修改保证金管理信息")
    public ApiResponse<DepositManagement> update(
            @Parameter(description = "保证金管理信息") @RequestBody DepositManagement depositManagement) {
        return depositManagementService.updateDepositManagement(depositManagement);
    }

    /**
     * 删除保证金记录
     */
    @DeleteMapping("/{id}")
    @Operation(summary = "删除保证金记录", description = "删除指定的保证金记录")
    public ApiResponse<String> delete(
            @Parameter(description = "保证金 ID") @PathVariable Long id) {
        return depositManagementService.deleteDepositManagement(id);
    }

    /**
     * 确认缴纳
     */
    @PutMapping("/{id}/confirm-payment")
    @Operation(summary = "确认缴纳", description = "确认保证金缴纳")
    public ApiResponse<String> confirmPayment(
            @Parameter(description = "保证金 ID") @PathVariable Long id,
            @Parameter(description = "缴纳凭证 URL") @RequestParam(required = false) String paymentVoucher) {
        return depositManagementService.confirmPayment(id, paymentVoucher);
    }

    /**
     * 审核退还申请
     */
    @PutMapping("/{id}/audit-refund")
    @Operation(summary = "审核退还申请", description = "审核保证金退还申请")
    public ApiResponse<String> auditRefund(
            @Parameter(description = "保证金 ID") @PathVariable Long id,
            @Parameter(description = "是否通过") @RequestParam Boolean approved,
            @Parameter(description = "审核意见") @RequestParam String opinion) {
        return depositManagementService.auditRefund(id, approved, opinion);
    }

    /**
     * 扣除保证金
     */
    @PutMapping("/{id}/deduct")
    @Operation(summary = "扣除保证金", description = "扣除违规商家的保证金")
    public ApiResponse<String> deductDeposit(
            @Parameter(description = "保证金 ID") @PathVariable Long id,
            @Parameter(description = "扣除金额") @RequestParam Double amount,
            @Parameter(description = "扣除原因") @RequestParam String reason) {
        return depositManagementService.deductDeposit(id, amount, reason);
    }

    /**
     * 查询保证金不足商家
     */
    @GetMapping("/insufficient")
    @Operation(summary = "查询保证金不足商家", description = "获取保证金不足的商家列表")
    public ApiResponse<List<DepositManagement>> getInsufficientDeposits() {
        return depositManagementService.getInsufficientDeposits();
    }

    /**
     * 统计保证金数据
     */
    @GetMapping("/statistics")
    @Operation(summary = "统计保证金数据", description = "统计保证金缴纳、退还、扣除数据")
    public ApiResponse<Map<String, Object>> getStatistics() {
        return depositManagementService.getDepositStatistics();
    }
}
