package com.petshop.controller.erp;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.inventory.*;
import com.petshop.service.erp.inventory.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 库存管理 Controller
 */
@RestController
@RequestMapping("/api/merchant/erp/inventory")
@PreAuthorize("hasRole('MERCHANT')")
public class InventoryController {

    @Autowired
    private InventoryService inventoryService;

    @Autowired
    private InventoryProductService inventoryProductService;

    @Autowired
    private InventoryMedicineService inventoryMedicineService;

    @Autowired
    private InventoryConsumableService inventoryConsumableService;

    @Autowired
    private InventoryCheckService inventoryCheckService;

    @Autowired
    private InventoryWarningService inventoryWarningService;

    @Autowired
    private InventoryTransferService inventoryTransferService;

    @Autowired
    private InventoryLockService inventoryLockService;

    @Autowired
    private InventoryWarningEnhancedService inventoryWarningEnhancedService;

    @Autowired
    private InventoryStatsService inventoryStatsService;

    // ==================== 基础库存管理 ====================

    /**
     * 分页查询库存列表
     */
    @GetMapping("/page")
    public ApiResponse<Map<String, Object>> getInventoryPage(
            @RequestParam Integer merchantId,
            @RequestParam(required = false) String inventoryType,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "1") Integer pageNum,
            @RequestParam(defaultValue = "10") Integer pageSize) {
        return inventoryService.getInventoryPage(merchantId, inventoryType, keyword, status, pageNum, pageSize);
    }

    /**
     * 查询库存详情
     */
    @GetMapping("/{id}")
    public ApiResponse<Inventory> getInventoryDetail(@PathVariable Integer id) {
        return inventoryService.getInventoryDetail(id);
    }

    /**
     * 更新库存数量
     */
    @PostMapping("/{id}/quantity")
    public ApiResponse<String> updateQuantity(
            @PathVariable Integer id,
            @RequestParam Integer quantity,
            @RequestParam(required = false) String reason) {
        return inventoryService.updateQuantity(id, quantity, reason);
    }

    /**
     * 批量更新库存
     */
    @PostMapping("/batch-update")
    public ApiResponse<String> batchUpdate(
            @RequestParam Integer merchantId,
            @RequestBody List<Inventory> inventories) {
        return inventoryService.batchUpdate(merchantId, inventories);
    }

    // ==================== 特殊库存查询 ====================

    /**
     * 查询低库存商品
     */
    @GetMapping("/low-stock")
    public ApiResponse<List<Inventory>> getLowStockInventory(
            @RequestParam Integer merchantId,
            @RequestParam(required = false, defaultValue = "10") Integer threshold) {
        return inventoryService.getLowStockInventory(merchantId, threshold);
    }

    /**
     * 查询近效期库存
     */
    @GetMapping("/near-expiry")
    public ApiResponse<List<Inventory>> getNearExpiryInventory(
            @RequestParam Integer merchantId,
            @RequestParam(required = false, defaultValue = "30") Integer days) {
        return inventoryService.getNearExpiryInventory(merchantId, days);
    }

    /**
     * 查询过期库存
     */
    @GetMapping("/expired")
    public ApiResponse<List<Inventory>> getExpiredInventory(@RequestParam Integer merchantId) {
        return inventoryService.getExpiredInventory(merchantId);
    }

    /**
     * 查询滞销品
     */
    @GetMapping("/slow-moving")
    public ApiResponse<List<Inventory>> getSlowMovingInventory(
            @RequestParam Integer merchantId,
            @RequestParam(required = false, defaultValue = "90") Integer days) {
        return inventoryService.getSlowMovingInventory(merchantId, days);
    }

    // ==================== 库存台账和报表 ====================

    /**
     * 查询库存台账
     */
    @GetMapping("/ledger")
    public ApiResponse<Map<String, Object>> getInventoryLedger(
            @RequestParam Integer merchantId,
            @RequestParam(required = false) LocalDateTime startDate,
            @RequestParam(required = false) LocalDateTime endDate,
            @RequestParam(required = false) String type,
            @RequestParam(defaultValue = "1") Integer pageNum,
            @RequestParam(defaultValue = "10") Integer pageSize) {
        return inventoryService.getInventoryLedger(merchantId, startDate, endDate, type, pageNum, pageSize);
    }

    /**
     * 生成库存报表
     */
    @PostMapping("/report/generate")
    public ApiResponse<Map<String, Object>> generateInventoryReport(
            @RequestParam Integer merchantId,
            @RequestParam(required = false) LocalDateTime startDate,
            @RequestParam(required = false) LocalDateTime endDate) {
        return inventoryService.generateInventoryReport(merchantId, startDate, endDate);
    }

    /**
     * 查询库存周转率
     */
    @GetMapping("/report/turnover-rate")
    public ApiResponse<Map<String, Object>> getInventoryTurnoverRate(
            @RequestParam Integer merchantId,
            @RequestParam(required = false) LocalDateTime startDate,
            @RequestParam(required = false) LocalDateTime endDate) {
        return inventoryService.getInventoryTurnoverRate(merchantId, startDate, endDate);
    }

    /**
     * 查询库存结构分析
     */
    @GetMapping("/report/structure-analysis")
    public ApiResponse<Map<String, Object>> getInventoryStructureAnalysis(@RequestParam Integer merchantId) {
        return inventoryService.getInventoryStructureAnalysis(merchantId);
    }

    /**
     * 查询库龄分析
     */
    @GetMapping("/report/age-analysis")
    public ApiResponse<Map<String, Object>> getInventoryAgeAnalysis(@RequestParam Integer merchantId) {
        return inventoryService.getInventoryAgeAnalysis(merchantId);
    }

    /**
     * 导出库存数据
     */
    @PostMapping("/export")
    public ApiResponse<String> exportInventory(
            @RequestParam Integer merchantId,
            @RequestParam(required = false) String inventoryType) {
        return inventoryService.exportInventory(merchantId, inventoryType);
    }

    // ==================== 商品库存管理 ====================

    /**
     * 查询商品库存列表
     */
    @GetMapping("/product/list")
    public ApiResponse<List<InventoryProduct>> getProductInventoryList(
            @RequestParam Integer merchantId,
            @RequestParam(required = false) String keyword) {
        return inventoryProductService.getProductInventoryList(merchantId, keyword);
    }

    /**
     * 查询商品库存详情
     */
    @GetMapping("/product/{id}")
    public ApiResponse<InventoryProduct> getProductInventoryDetail(@PathVariable Integer id) {
        return inventoryProductService.getProductInventoryDetail(id);
    }

    /**
     * 创建商品库存
     */
    @PostMapping("/product/create")
    public ApiResponse<InventoryProduct> createProductInventory(@RequestBody InventoryProduct inventoryProduct) {
        return inventoryProductService.createProductInventory(inventoryProduct);
    }

    /**
     * 更新商品库存
     */
    @PutMapping("/product/update")
    public ApiResponse<InventoryProduct> updateProductInventory(@RequestBody InventoryProduct inventoryProduct) {
        return inventoryProductService.updateProductInventory(inventoryProduct);
    }

    /**
     * 批量创建商品库存
     */
    @PostMapping("/product/batch-create")
    public ApiResponse<String> batchCreateProductInventory(
            @RequestParam Integer merchantId,
            @RequestBody List<InventoryProduct> products) {
        return inventoryProductService.batchCreateProductInventory(merchantId, products);
    }

    // ==================== 药品库存管理 ====================

    /**
     * 查询药品库存列表
     */
    @GetMapping("/medicine/list")
    public ApiResponse<List<InventoryMedicine>> getMedicineInventoryList(
            @RequestParam Integer merchantId,
            @RequestParam(required = false) String keyword) {
        return inventoryMedicineService.getMedicineInventoryList(merchantId, keyword);
    }

    /**
     * 查询药品库存详情
     */
    @GetMapping("/medicine/{id}")
    public ApiResponse<InventoryMedicine> getMedicineInventoryDetail(@PathVariable Integer id) {
        return inventoryMedicineService.getMedicineInventoryDetail(id);
    }

    /**
     * 创建药品库存
     */
    @PostMapping("/medicine/create")
    public ApiResponse<InventoryMedicine> createMedicineInventory(@RequestBody InventoryMedicine inventoryMedicine) {
        return inventoryMedicineService.createMedicineInventory(inventoryMedicine);
    }

    /**
     * 更新药品库存
     */
    @PutMapping("/medicine/update")
    public ApiResponse<InventoryMedicine> updateMedicineInventory(@RequestBody InventoryMedicine inventoryMedicine) {
        return inventoryMedicineService.updateMedicineInventory(inventoryMedicine);
    }

    /**
     * 批量创建药品库存
     */
    @PostMapping("/medicine/batch-create")
    public ApiResponse<String> batchCreateMedicineInventory(
            @RequestParam Integer merchantId,
            @RequestBody List<InventoryMedicine> medicines) {
        return inventoryMedicineService.batchCreateMedicineInventory(merchantId, medicines);
    }

    // ==================== 耗材库存管理 ====================

    /**
     * 查询耗材库存列表
     */
    @GetMapping("/consumable/list")
    public ApiResponse<List<InventoryConsumable>> getConsumableInventoryList(
            @RequestParam Integer merchantId,
            @RequestParam(required = false) String keyword) {
        return inventoryConsumableService.getConsumableInventoryList(merchantId, keyword);
    }

    /**
     * 查询耗材库存详情
     */
    @GetMapping("/consumable/{id}")
    public ApiResponse<InventoryConsumable> getConsumableInventoryDetail(@PathVariable Integer id) {
        return inventoryConsumableService.getConsumableInventoryDetail(id);
    }

    /**
     * 创建耗材库存
     */
    @PostMapping("/consumable/create")
    public ApiResponse<InventoryConsumable> createConsumableInventory(@RequestBody InventoryConsumable inventoryConsumable) {
        return inventoryConsumableService.createConsumableInventory(inventoryConsumable);
    }

    /**
     * 更新耗材库存
     */
    @PutMapping("/consumable/update")
    public ApiResponse<InventoryConsumable> updateConsumableInventory(@RequestBody InventoryConsumable inventoryConsumable) {
        return inventoryConsumableService.updateConsumableInventory(inventoryConsumable);
    }

    /**
     * 批量创建耗材库存
     */
    @PostMapping("/consumable/batch-create")
    public ApiResponse<String> batchCreateConsumableInventory(
            @RequestParam Integer merchantId,
            @RequestBody List<InventoryConsumable> consumables) {
        return inventoryConsumableService.batchCreateConsumableInventory(merchantId, consumables);
    }

    // ==================== 库存盘点管理 ====================

    /**
     * 创建盘点任务
     */
    @PostMapping("/check/create")
    public ApiResponse<Integer> createCheckTask(
            @RequestParam Integer merchantId,
            @RequestParam String checkType,
            @RequestParam(required = false) String scope,
            @RequestParam(required = false) String remark) {
        return inventoryCheckService.createCheckTask(merchantId, checkType, scope, remark);
    }

    /**
     * 执行盘点
     */
    @PostMapping("/check/{id}/execute")
    public ApiResponse<String> executeCheck(
            @PathVariable Integer id,
            @RequestParam Integer actualCount,
            @RequestParam(required = false) String remark) {
        return inventoryCheckService.executeCheck(id, actualCount, remark);
    }

    /**
     * 完成盘点
     */
    @PostMapping("/check/{id}/complete")
    public ApiResponse<String> completeCheck(@PathVariable Integer id) {
        return inventoryCheckService.completeCheck(id);
    }

    /**
     * 取消盘点
     */
    @PostMapping("/check/{id}/cancel")
    public ApiResponse<String> cancelCheck(
            @PathVariable Integer id,
            @RequestParam String reason) {
        return inventoryCheckService.cancelCheck(id, reason);
    }

    /**
     * 查询盘点列表
     */
    @GetMapping("/check/page")
    public ApiResponse<Map<String, Object>> getCheckPage(
            @RequestParam Integer merchantId,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) LocalDateTime startDate,
            @RequestParam(required = false) LocalDateTime endDate,
            @RequestParam(defaultValue = "1") Integer pageNum,
            @RequestParam(defaultValue = "10") Integer pageSize) {
        return inventoryCheckService.getCheckPage(merchantId, status, startDate, endDate, pageNum, pageSize);
    }

    /**
     * 查询盘点详情
     */
    @GetMapping("/check/{id}")
    public ApiResponse<InventoryCheck> getCheckDetail(@PathVariable Integer id) {
        return inventoryCheckService.getCheckDetail(id);
    }

    /**
     * 处理盘盈盘亏
     */
    @PostMapping("/check/{id}/process-difference")
    public ApiResponse<String> processInventoryDifference(@PathVariable Integer id) {
        return inventoryCheckService.processInventoryDifference(id);
    }

    // ==================== 库存预警管理 ====================

    /**
     * 查询预警列表
     */
    @GetMapping("/warning/list")
    public ApiResponse<List<InventoryWarning>> getWarningList(
            @RequestParam Integer merchantId,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String status) {
        return inventoryWarningService.getWarningList(merchantId, type, status);
    }

    /**
     * 查询预警详情
     */
    @GetMapping("/warning/{id}")
    public ApiResponse<InventoryWarning> getWarningDetail(@PathVariable Integer id) {
        return inventoryWarningService.getWarningDetail(id);
    }

    /**
     * 处理预警
     */
    @PostMapping("/warning/{id}/process")
    public ApiResponse<String> processWarning(
            @PathVariable Integer id,
            @RequestParam String status,
            @RequestParam(required = false) String remark) {
        return inventoryWarningService.processWarning(id, status, remark);
    }

    /**
     * 批量处理预警
     */
    @PostMapping("/warning/batch-process")
    public ApiResponse<String> batchProcessWarning(
            @RequestBody List<Integer> ids,
            @RequestParam String status) {
        return inventoryWarningService.batchProcessWarning(ids, status);
    }

    /**
     * 设置预警阈值
     */
    @PostMapping("/warning/set-threshold")
    public ApiResponse<String> setWarningThreshold(
            @RequestParam Integer merchantId,
            @RequestParam Integer itemId,
            @RequestParam(required = false) Integer minStock,
            @RequestParam(required = false) Integer maxStock) {
        return inventoryWarningService.setWarningThreshold(merchantId, itemId, minStock, maxStock);
    }

    /**
     * 查询预警统计
     */
    @GetMapping("/warning/statistics")
    public ApiResponse<Map<String, Object>> getWarningStatistics(@RequestParam Integer merchantId) {
        return inventoryWarningService.getWarningStatistics(merchantId);
    }

    // ==================== 库存调拨管理 ====================

    /**
     * 创建调拨申请
     */
    @PostMapping("/transfer/create")
    public ApiResponse<Integer> createTransfer(@RequestBody InventoryTransfer transfer) {
        return inventoryTransferService.createTransfer(transfer);
    }

    /**
     * 审批调拨申请
     */
    @PostMapping("/transfer/{id}/approve")
    public ApiResponse<String> approveTransfer(
            @PathVariable Integer id,
            @RequestParam Boolean approved,
            @RequestParam(required = false) String remark) {
        return inventoryTransferService.approveTransfer(id, approved, remark);
    }

    /**
     * 执行调拨
     */
    @PostMapping("/transfer/{id}/execute")
    public ApiResponse<String> executeTransfer(@PathVariable Integer id) {
        return inventoryTransferService.executeTransfer(id);
    }

    /**
     * 取消调拨
     */
    @PostMapping("/transfer/{id}/cancel")
    public ApiResponse<String> cancelTransfer(
            @PathVariable Integer id,
            @RequestParam String reason) {
        return inventoryTransferService.cancelTransfer(id, reason);
    }

    /**
     * 查询调拨列表
     */
    @GetMapping("/transfer/page")
    public ApiResponse<Map<String, Object>> getTransferPage(
            @RequestParam Integer merchantId,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) LocalDateTime startDate,
            @RequestParam(required = false) LocalDateTime endDate,
            @RequestParam(defaultValue = "1") Integer pageNum,
            @RequestParam(defaultValue = "10") Integer pageSize) {
        return inventoryTransferService.getTransferPage(merchantId, status, startDate, endDate, pageNum, pageSize);
    }

    /**
     * 查询调拨详情
     */
    @GetMapping("/transfer/{id}")
    public ApiResponse<InventoryTransfer> getTransferDetail(@PathVariable Integer id) {
        return inventoryTransferService.getTransferDetail(id);
    }

    /**
     * 查询调拨记录
     */
    @GetMapping("/transfer/records")
    public ApiResponse<List<InventoryTransfer>> getTransferRecords(@RequestParam Integer merchantId) {
        return inventoryTransferService.getTransferRecords(merchantId);
    }

    // ==================== 库存锁定管理 ====================

    /**
     * 锁定库存（下单时）
     */
    @PostMapping("/lock/stock")
    public ApiResponse<Map<String, Object>> lockStock(
            @RequestParam Integer merchantId,
            @RequestParam Integer productId,
            @RequestParam Integer quantity,
            @RequestParam String orderNo,
            @RequestParam(required = false, defaultValue = "ORDER") String lockType) {
        return inventoryLockService.lockStock(merchantId, productId, quantity, orderNo, lockType);
    }

    /**
     * 扣减库存（支付后）
     */
    @PostMapping("/deduct/stock")
    public ApiResponse<Map<String, Object>> deductStock(
            @RequestParam Integer merchantId,
            @RequestParam Integer productId,
            @RequestParam Integer quantity,
            @RequestParam String orderNo,
            @RequestParam(required = false, defaultValue = "PAYMENT") String lockType) {
        return inventoryLockService.deductStock(merchantId, productId, quantity, orderNo, lockType);
    }

    /**
     * 释放锁定库存（订单取消时）
     */
    @PostMapping("/release/locked-stock")
    public ApiResponse<Map<String, Object>> releaseLockedStock(
            @RequestParam Integer merchantId,
            @RequestParam Integer productId,
            @RequestParam Integer quantity,
            @RequestParam String orderNo,
            @RequestParam(required = false) String reason) {
        return inventoryLockService.releaseLockedStock(merchantId, productId, quantity, orderNo, reason);
    }

    /**
     * 获取库存状态
     */
    @GetMapping("/stock-status")
    public ApiResponse<Map<String, Object>> getStockStatus(
            @RequestParam Integer merchantId,
            @RequestParam Integer productId) {
        return inventoryLockService.getStockStatus(merchantId, productId);
    }

    /**
     * 批量锁定库存
     */
    @PostMapping("/lock/batch")
    public ApiResponse<String> batchLockStock(
            @RequestParam Integer merchantId,
            @RequestBody List<Map<String, Integer>> items,
            @RequestParam String orderNo,
            @RequestParam(required = false, defaultValue = "ORDER") String lockType) {
        return inventoryLockService.batchLockStock(merchantId, items, orderNo, lockType);
    }

    // ==================== 库存预警增强 ====================

    /**
     * 检查并生成预警
     */
    @PostMapping("/warning/check-and-generate")
    public ApiResponse<String> checkAndGenerateWarnings(@RequestParam Integer merchantId) {
        return inventoryWarningEnhancedService.checkAndGenerateWarnings(merchantId);
    }

    /**
     * 获取预警列表（增强版）
     */
    @GetMapping("/warning/list-enhanced")
    public ApiResponse<List<InventoryWarning>> getWarningListEnhanced(
            @RequestParam Integer merchantId,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String level) {
        return inventoryWarningEnhancedService.getWarningList(merchantId, type, status, level);
    }

    /**
     * 获取预警统计（增强版）
     */
    @GetMapping("/warning/statistics-enhanced")
    public ApiResponse<Map<String, Object>> getWarningStatisticsEnhanced(@RequestParam Integer merchantId) {
        return inventoryWarningEnhancedService.getWarningStatistics(merchantId);
    }

    /**
     * 处理预警（增强版）
     */
    @PostMapping("/warning/process")
    public ApiResponse<String> processWarning(
            @PathVariable Integer id,
            @RequestParam Integer handlerId,
            @RequestParam(required = false) String handleMeasure,
            @RequestParam(required = false) String handleResult) {
        return inventoryWarningEnhancedService.processWarning(id, handlerId, handleMeasure, handleResult);
    }

    /**
     * 批量处理预警
     */
    @PostMapping("/warning/batch-process-enhanced")
    public ApiResponse<String> batchProcessWarnings(
            @RequestBody List<Integer> ids,
            @RequestParam Integer handlerId,
            @RequestParam String handleStatus) {
        return inventoryWarningEnhancedService.batchProcessWarnings(ids, handlerId, handleStatus);
    }

    /**
     * 设置预警阈值（增强版）
     */
    @PostMapping("/warning/set-threshold-enhanced")
    public ApiResponse<String> setWarningThresholdEnhanced(
            @RequestParam Integer merchantId,
            @RequestParam Integer productId,
            @RequestParam(required = false) Integer minStock,
            @RequestParam(required = false) Integer maxStock) {
        return inventoryWarningEnhancedService.setWarningThreshold(merchantId, productId, minStock, maxStock);
    }

    // ==================== 库存统计报表 ====================

    /**
     * 获取库存周转率
     */
    @GetMapping("/stats/turnover-rate")
    public ApiResponse<Map<String, Object>> getTurnoverRate(
            @RequestParam Integer merchantId,
            @RequestParam(required = false) LocalDateTime startDate,
            @RequestParam(required = false) LocalDateTime endDate) {
        return inventoryStatsService.getTurnoverRate(merchantId, startDate, endDate);
    }

    /**
     * 获取滞销品分析
     */
    @GetMapping("/stats/slow-moving")
    public ApiResponse<Map<String, Object>> getSlowMovingAnalysis(
            @RequestParam Integer merchantId,
            @RequestParam(required = false, defaultValue = "90") Integer days) {
        return inventoryStatsService.getSlowMovingAnalysis(merchantId, days);
    }

    /**
     * 获取库存结构分析
     */
    @GetMapping("/stats/structure-analysis")
    public ApiResponse<Map<String, Object>> getStructureAnalysis(@RequestParam Integer merchantId) {
        return inventoryStatsService.getStructureAnalysis(merchantId);
    }

    /**
     * 获取库龄分析
     */
    @GetMapping("/stats/age-analysis")
    public ApiResponse<Map<String, Object>> getAgeAnalysis(@RequestParam Integer merchantId) {
        return inventoryStatsService.getAgeAnalysis(merchantId);
    }

    /**
     * 获取库存 ABC 分析
     */
    @GetMapping("/stats/abc-analysis")
    public ApiResponse<Map<String, Object>> getAbcAnalysis(@RequestParam Integer merchantId) {
        return inventoryStatsService.getAbcAnalysis(merchantId);
    }

    /**
     * 获取库存汇总报表
     */
    @GetMapping("/stats/summary-report")
    public ApiResponse<Map<String, Object>> getSummaryReport(
            @RequestParam Integer merchantId,
            @RequestParam(required = false) LocalDateTime startDate,
            @RequestParam(required = false) LocalDateTime endDate) {
        return inventoryStatsService.getSummaryReport(merchantId, startDate, endDate);
    }
}
