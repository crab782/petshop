package com.petshop.controller.erp;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.finance.*;
import com.petshop.service.erp.finance.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 财务管理 Controller
 */
@RestController
@RequestMapping("/api/merchant/erp/finance")
@PreAuthorize("hasRole('MERCHANT')")
public class FinanceController {

    @Autowired
    private FinanceReconciliationService financeReconciliationService;

    @Autowired
    private FinanceCostService financeCostService;

    @Autowired
    private FinanceProfitService financeProfitService;

    @Autowired
    private FinanceReportService financeReportService;

    // ==================== 财务对账 ====================

    /**
     * 创建对账记录
     */
    @PostMapping("/reconciliation/create")
    public ApiResponse<FinanceReconciliation> createReconciliation(@RequestBody FinanceReconciliation reconciliation) {
        return financeReconciliationService.createReconciliation(reconciliation);
    }

    /**
     * 查询对账列表
     */
    @GetMapping("/reconciliation/list")
    public ApiResponse<List<FinanceReconciliation>> getReconciliationList(
            @RequestParam Integer merchantId,
            @RequestParam(required = false) LocalDateTime startDate,
            @RequestParam(required = false) LocalDateTime endDate) {
        return financeReconciliationService.getReconciliationList(merchantId, startDate, endDate);
    }

    /**
     * 处理对账差异
     */
    @PostMapping("/reconciliation/{id}/process-difference")
    public ApiResponse<String> processDifference(
            @PathVariable Integer id,
            @RequestParam String remark) {
        return financeReconciliationService.processDifference(id, remark);
    }

    // ==================== 成本核算 ====================

    /**
     * 记录成本
     */
    @PostMapping("/cost/record")
    public ApiResponse<FinanceCost> recordCost(@RequestBody FinanceCost cost) {
        return financeCostService.recordCost(cost);
    }

    /**
     * 查询成本列表
     */
    @GetMapping("/cost/list")
    public ApiResponse<List<FinanceCost>> getCostList(
            @RequestParam Integer merchantId,
            @RequestParam(required = false) LocalDateTime startDate,
            @RequestParam(required = false) LocalDateTime endDate) {
        return financeCostService.getCostList(merchantId, startDate, endDate);
    }

    /**
     * 成本分析
     */
    @GetMapping("/cost/analyze")
    public ApiResponse<Map<String, Object>> analyzeCost(
            @RequestParam Integer merchantId,
            @RequestParam(required = false) LocalDateTime startDate,
            @RequestParam(required = false) LocalDateTime endDate) {
        return financeCostService.analyzeCost(merchantId, startDate, endDate);
    }

    // ==================== 利润分析 ====================

    /**
     * 查询利润数据
     */
    @GetMapping("/profit/data")
    public ApiResponse<Map<String, Object>> getProfitData(
            @RequestParam Integer merchantId,
            @RequestParam(required = false) LocalDateTime startDate,
            @RequestParam(required = false) LocalDateTime endDate) {
        return financeProfitService.getProfitData(merchantId, startDate, endDate);
    }

    /**
     * 利润率分析
     */
    @GetMapping("/profit/margin")
    public ApiResponse<Map<String, Object>> analyzeProfitMargin(
            @RequestParam Integer merchantId,
            @RequestParam(required = false) LocalDateTime startDate,
            @RequestParam(required = false) LocalDateTime endDate) {
        return financeProfitService.analyzeProfitMargin(merchantId, startDate, endDate);
    }

    // ==================== 财务报表 ====================

    /**
     * 生成财务报表
     */
    @PostMapping("/report/generate")
    public ApiResponse<FinanceReport> generateReport(
            @RequestParam Integer merchantId,
            @RequestParam String type,
            @RequestParam(required = false) LocalDateTime startDate,
            @RequestParam(required = false) LocalDateTime endDate) {
        return financeReportService.generateReport(merchantId, type, startDate, endDate);
    }

    /**
     * 查询财务报表列表
     */
    @GetMapping("/report/list")
    public ApiResponse<Map<String, Object>> getReportList(
            @RequestParam Integer merchantId,
            @RequestParam(required = false) String type) {
        return financeReportService.getReportList(merchantId, type);
    }
}
