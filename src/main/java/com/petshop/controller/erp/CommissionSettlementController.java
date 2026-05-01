package com.petshop.controller.erp;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.finance.CommissionSettlement;
import com.petshop.service.erp.finance.CommissionSettlementService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * 佣金结算管理 Controller
 */
@RestController
@RequestMapping("/api/admin/erp/commission-settlement")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "佣金结算管理", description = "商家佣金结算、对账管理")
public class CommissionSettlementController {

    @Autowired
    private CommissionSettlementService commissionSettlementService;

    /**
     * 分页查询佣金结算列表
     */
    @GetMapping("/list")
    @Operation(summary = "分页查询佣金结算列表", description = "支持按商家 ID、结算周期、结算状态筛选")
    public ApiResponse<Map<String, Object>> getList(
            @Parameter(description = "商家 ID") @RequestParam(required = false) Long merchantId,
            @Parameter(description = "周期类型：1-日结，2-周结，3-月结") @RequestParam(required = false) Integer cycleType,
            @Parameter(description = "结算状态：0-待结算，1-结算中，2-已结算，3-已驳回") @RequestParam(required = false) Integer settlementStatus,
            @Parameter(description = "开始日期") @RequestParam(required = false) LocalDate startDate,
            @Parameter(description = "结束日期") @RequestParam(required = false) LocalDate endDate,
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") Integer pageNum,
            @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") Integer pageSize) {
        return commissionSettlementService.getCommissionSettlementPage(merchantId, cycleType, settlementStatus, startDate, endDate, pageNum, pageSize);
    }

    /**
     * 查询佣金结算详情
     */
    @GetMapping("/{id}")
    @Operation(summary = "查询佣金结算详情", description = "根据结算 ID 查询详细信息")
    public ApiResponse<CommissionSettlement> getDetail(
            @Parameter(description = "结算 ID") @PathVariable Long id) {
        return commissionSettlementService.getCommissionSettlementDetail(id);
    }

    /**
     * 创建佣金结算记录
     */
    @PostMapping("/create")
    @Operation(summary = "创建佣金结算记录", description = "新增佣金结算单")
    public ApiResponse<CommissionSettlement> create(
            @Parameter(description = "佣金结算信息") @RequestBody CommissionSettlement commissionSettlement) {
        return commissionSettlementService.createCommissionSettlement(commissionSettlement);
    }

    /**
     * 更新佣金结算
     */
    @PutMapping("/update")
    @Operation(summary = "更新佣金结算", description = "修改佣金结算信息")
    public ApiResponse<CommissionSettlement> update(
            @Parameter(description = "佣金结算信息") @RequestBody CommissionSettlement commissionSettlement) {
        return commissionSettlementService.updateCommissionSettlement(commissionSettlement);
    }

    /**
     * 删除佣金结算
     */
    @DeleteMapping("/{id}")
    @Operation(summary = "删除佣金结算", description = "删除指定的佣金结算记录")
    public ApiResponse<String> delete(
            @Parameter(description = "结算 ID") @PathVariable Long id) {
        return commissionSettlementService.deleteCommissionSettlement(id);
    }

    /**
     * 审核通过
     */
    @PutMapping("/{id}/approve")
    @Operation(summary = "审核通过", description = "审核通过佣金结算")
    public ApiResponse<String> approve(
            @Parameter(description = "结算 ID") @PathVariable Long id,
            @Parameter(description = "审核意见") @RequestParam(required = false) String opinion) {
        return commissionSettlementService.auditSettlement(id, true, opinion);
    }

    /**
     * 审核拒绝
     */
    @PutMapping("/{id}/reject")
    @Operation(summary = "审核拒绝", description = "审核驳回佣金结算")
    public ApiResponse<String> reject(
            @Parameter(description = "结算 ID") @PathVariable Long id,
            @Parameter(description = "拒绝原因") @RequestParam String reason) {
        return commissionSettlementService.auditSettlement(id, false, reason);
    }

    /**
     * 执行结算
     */
    @PutMapping("/{id}/execute")
    @Operation(summary = "执行结算", description = "执行佣金结算打款")
    public ApiResponse<String> executeSettlement(
            @Parameter(description = "结算 ID") @PathVariable Long id,
            @Parameter(description = "转账凭证 URL") @RequestParam(required = false) String transferVoucher) {
        return commissionSettlementService.executeSettlement(id, transferVoucher);
    }

    /**
     * 查询待结算列表
     */
    @GetMapping("/pending")
    @Operation(summary = "查询待结算列表", description = "获取所有待结算的佣金记录")
    public ApiResponse<List<CommissionSettlement>> getPendingSettlements() {
        return commissionSettlementService.getPendingSettlements();
    }

    /**
     * 统计结算数据
     */
    @GetMapping("/statistics")
    @Operation(summary = "统计结算数据", description = "统计佣金结算数据")
    public ApiResponse<Map<String, Object>> getStatistics(
            @Parameter(description = "商家 ID") @RequestParam(required = false) Long merchantId,
            @Parameter(description = "开始日期") @RequestParam(required = false) LocalDate startDate,
            @Parameter(description = "结束日期") @RequestParam(required = false) LocalDate endDate) {
        return commissionSettlementService.getSettlementStatistics(merchantId, startDate, endDate);
    }
}
