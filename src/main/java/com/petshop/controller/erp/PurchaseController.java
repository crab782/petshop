package com.petshop.controller.erp;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.purchase.*;
import com.petshop.service.erp.purchase.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 采购管理 Controller
 */
@RestController
@RequestMapping("/api/merchant/erp/purchase")
@PreAuthorize("hasRole('MERCHANT')")
public class PurchaseController {

    @Autowired
    private SupplierService supplierService;

    @Autowired
    private PurchaseOrderService purchaseOrderService;

    @Autowired
    private PurchasePlanService purchasePlanService;

    @Autowired
    private SupplierEvaluationService supplierEvaluationService;

    // ==================== 供应商管理 ====================

    /**
     * 分页查询供应商列表
     */
    @GetMapping("/supplier/page")
    public ApiResponse<Map<String, Object>> getSupplierPage(
            @RequestParam Integer merchantId,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "1") Integer pageNum,
            @RequestParam(defaultValue = "10") Integer pageSize) {
        return supplierService.getSupplierPage(merchantId, keyword, type, status, pageNum, pageSize);
    }

    /**
     * 查询供应商详情
     */
    @GetMapping("/supplier/{id}")
    public ApiResponse<Supplier> getSupplierDetail(@PathVariable Integer id) {
        return supplierService.getSupplierDetail(id);
    }

    /**
     * 创建供应商
     */
    @PostMapping("/supplier/create")
    public ApiResponse<Supplier> createSupplier(@RequestBody Supplier supplier) {
        return supplierService.createSupplier(supplier);
    }

    /**
     * 更新供应商
     */
    @PutMapping("/supplier/update")
    public ApiResponse<Supplier> updateSupplier(@RequestBody Supplier supplier) {
        return supplierService.updateSupplier(supplier);
    }

    /**
     * 删除供应商
     */
    @DeleteMapping("/supplier/{id}")
    public ApiResponse<String> deleteSupplier(@PathVariable Integer id) {
        return supplierService.deleteSupplier(id);
    }

    /**
     * 审核供应商
     */
    @PostMapping("/supplier/{id}/audit")
    public ApiResponse<String> auditSupplier(
            @PathVariable Integer id,
            @RequestParam Boolean approved,
            @RequestParam(required = false) String opinion) {
        return supplierService.auditSupplier(id, approved, opinion);
    }

    /**
     * 查询待审核供应商
     */
    @GetMapping("/supplier/pending")
    public ApiResponse<List<Supplier>> getPendingSuppliers(@RequestParam Integer merchantId) {
        return supplierService.getPendingSuppliers(merchantId);
    }

    /**
     * 查询优先供应商
     */
    @GetMapping("/supplier/priority")
    public ApiResponse<List<Supplier>> getPrioritySuppliers(@RequestParam Integer merchantId) {
        return supplierService.getPrioritySuppliers(merchantId);
    }

    /**
     * 搜索供应商
     */
    @GetMapping("/supplier/search")
    public ApiResponse<List<Supplier>> searchSuppliers(
            @RequestParam Integer merchantId,
            @RequestParam String keyword) {
        return supplierService.searchSuppliers(merchantId, keyword);
    }

    // ==================== 采购订单管理 ====================

    /**
     * 分页查询采购订单列表
     */
    @GetMapping("/order/page")
    public ApiResponse<Map<String, Object>> getPurchaseOrderPage(
            @RequestParam Integer merchantId,
            @RequestParam(required = false) String orderNo,
            @RequestParam(required = false) Integer supplierId,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) LocalDateTime startDate,
            @RequestParam(required = false) LocalDateTime endDate,
            @RequestParam(defaultValue = "1") Integer pageNum,
            @RequestParam(defaultValue = "10") Integer pageSize) {
        return purchaseOrderService.getPurchaseOrderPage(merchantId, orderNo, supplierId, status,
                startDate, endDate, pageNum, pageSize);
    }

    /**
     * 查询采购订单详情
     */
    @GetMapping("/order/{id}")
    public ApiResponse<PurchaseOrder> getPurchaseOrderDetail(@PathVariable Integer id) {
        return purchaseOrderService.getPurchaseOrderDetail(id);
    }

    /**
     * 创建采购订单
     */
    @PostMapping("/order/create")
    public ApiResponse<PurchaseOrder> createPurchaseOrder(@RequestBody PurchaseOrder purchaseOrder) {
        return purchaseOrderService.createPurchaseOrder(purchaseOrder);
    }

    /**
     * 更新采购订单
     */
    @PutMapping("/order/update")
    public ApiResponse<PurchaseOrder> updatePurchaseOrder(@RequestBody PurchaseOrder purchaseOrder) {
        return purchaseOrderService.updatePurchaseOrder(purchaseOrder);
    }

    /**
     * 取消采购订单
     */
    @PostMapping("/order/{id}/cancel")
    public ApiResponse<String> cancelPurchaseOrder(
            @PathVariable Integer id,
            @RequestParam String reason) {
        return purchaseOrderService.cancelPurchaseOrder(id, reason);
    }

    /**
     * 审核采购订单
     */
    @PostMapping("/order/{id}/audit")
    public ApiResponse<String> auditPurchaseOrder(
            @PathVariable Integer id,
            @RequestParam Boolean approved,
            @RequestParam(required = false) String opinion) {
        return purchaseOrderService.auditPurchaseOrder(id, approved, opinion);
    }

    /**
     * 确认收货
     */
    @PostMapping("/order/{id}/confirm-receipt")
    public ApiResponse<String> confirmReceipt(
            @PathVariable Integer id,
            @RequestParam Integer quantity,
            @RequestParam(required = false) String quality) {
        return purchaseOrderService.confirmReceipt(id, quantity, quality);
    }

    /**
     * 申请退款
     */
    @PostMapping("/order/{id}/apply-refund")
    public ApiResponse<String> applyRefund(
            @PathVariable Integer id,
            @RequestParam String reason,
            @RequestParam String amount) {
        return purchaseOrderService.applyRefund(id, reason, amount);
    }

    /**
     * 查询待审核采购订单
     */
    @GetMapping("/order/pending")
    public ApiResponse<List<PurchaseOrder>> getPendingPurchaseOrders(@RequestParam Integer merchantId) {
        return purchaseOrderService.getPendingPurchaseOrders(merchantId);
    }

    /**
     * 查询采购订单统计
     */
    @GetMapping("/order/statistics")
    public ApiResponse<Map<String, Object>> getPurchaseOrderStatistics(
            @RequestParam Integer merchantId,
            @RequestParam(required = false) LocalDateTime startDate,
            @RequestParam(required = false) LocalDateTime endDate) {
        return purchaseOrderService.getPurchaseOrderStatistics(merchantId, startDate, endDate);
    }

    // ==================== 采购计划管理 ====================

    /**
     * 创建采购计划
     */
    @PostMapping("/plan/create")
    public ApiResponse<PurchasePlan> createPurchasePlan(@RequestBody PurchasePlan purchasePlan) {
        return purchasePlanService.createPurchasePlan(purchasePlan);
    }

    /**
     * 更新采购计划
     */
    @PutMapping("/plan/update")
    public ApiResponse<PurchasePlan> updatePurchasePlan(@RequestBody PurchasePlan purchasePlan) {
        return purchasePlanService.updatePurchasePlan(purchasePlan);
    }

    /**
     * 删除采购计划
     */
    @DeleteMapping("/plan/{id}")
    public ApiResponse<String> deletePurchasePlan(@PathVariable Integer id) {
        return purchasePlanService.deletePurchasePlan(id);
    }

    /**
     * 查询采购计划列表
     */
    @GetMapping("/plan/list")
    public ApiResponse<List<PurchasePlan>> getPurchasePlanList(
            @RequestParam Integer merchantId,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) LocalDateTime startDate,
            @RequestParam(required = false) LocalDateTime endDate) {
        return purchasePlanService.getPurchasePlanList(merchantId, status, startDate, endDate);
    }

    /**
     * 查询采购计划详情
     */
    @GetMapping("/plan/{id}")
    public ApiResponse<PurchasePlan> getPurchasePlanDetail(@PathVariable Integer id) {
        return purchasePlanService.getPurchasePlanDetail(id);
    }

    /**
     * 生成采购建议
     */
    @GetMapping("/plan/suggestions")
    public ApiResponse<List<PurchasePlan>> generatePurchaseSuggestions(@RequestParam Integer merchantId) {
        return purchasePlanService.generatePurchaseSuggestions(merchantId);
    }

    /**
     * 审核采购计划
     */
    @PostMapping("/plan/{id}/audit")
    public ApiResponse<String> auditPurchasePlan(
            @PathVariable Integer id,
            @RequestParam Boolean approved,
            @RequestParam(required = false) String opinion) {
        return purchasePlanService.auditPurchasePlan(id, approved, opinion);
    }

    /**
     * 执行采购计划
     */
    @PostMapping("/plan/{id}/execute")
    public ApiResponse<String> executePurchasePlan(@PathVariable Integer id) {
        return purchasePlanService.executePurchasePlan(id);
    }

    /**
     * 取消采购计划
     */
    @PostMapping("/plan/{id}/cancel")
    public ApiResponse<String> cancelPurchasePlan(
            @PathVariable Integer id,
            @RequestParam String reason) {
        return purchasePlanService.cancelPurchasePlan(id, reason);
    }

    // ==================== 供应商评价管理 ====================

    /**
     * 创建供应商评价
     */
    @PostMapping("/evaluation/create")
    public ApiResponse<SupplierEvaluation> createEvaluation(@RequestBody SupplierEvaluation evaluation) {
        return supplierEvaluationService.createEvaluation(evaluation);
    }

    /**
     * 更新供应商评价
     */
    @PutMapping("/evaluation/update")
    public ApiResponse<SupplierEvaluation> updateEvaluation(@RequestBody SupplierEvaluation evaluation) {
        return supplierEvaluationService.updateEvaluation(evaluation);
    }

    /**
     * 查询供应商评价列表
     */
    @GetMapping("/evaluation/list")
    public ApiResponse<List<SupplierEvaluation>> getEvaluationList(
            @RequestParam Integer merchantId,
            @RequestParam(required = false) Integer supplierId,
            @RequestParam(required = false) LocalDateTime startDate,
            @RequestParam(required = false) LocalDateTime endDate) {
        return supplierEvaluationService.getEvaluationList(merchantId, supplierId, startDate, endDate);
    }

    /**
     * 查询供应商评价详情
     */
    @GetMapping("/evaluation/{id}")
    public ApiResponse<SupplierEvaluation> getEvaluationDetail(@PathVariable Integer id) {
        return supplierEvaluationService.getEvaluationDetail(id);
    }

    /**
     * 查询供应商综合评分
     */
    @GetMapping("/evaluation/supplier-score")
    public ApiResponse<Map<String, Object>> getSupplierTotalScore(
            @RequestParam Integer merchantId,
            @RequestParam Integer supplierId) {
        return supplierEvaluationService.getSupplierTotalScore(merchantId, supplierId);
    }

    /**
     * 计算供应商评级
     */
    @GetMapping("/evaluation/supplier-level")
    public ApiResponse<Map<String, Object>> calculateSupplierLevel(
            @RequestParam Integer merchantId,
            @RequestParam Integer supplierId) {
        return supplierEvaluationService.calculateSupplierLevel(merchantId, supplierId);
    }

    /**
     * 查询供应商评价统计
     */
    @GetMapping("/evaluation/statistics")
    public ApiResponse<Map<String, Object>> getEvaluationStatistics(@RequestParam Integer merchantId) {
        return supplierEvaluationService.getEvaluationStatistics(merchantId);
    }

    /**
     * 批量评价供应商
     */
    @PostMapping("/evaluation/batch")
    public ApiResponse<String> batchEvaluate(@RequestBody List<SupplierEvaluation> evaluations) {
        return supplierEvaluationService.batchEvaluate(evaluations);
    }
}
