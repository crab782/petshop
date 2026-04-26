package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.his.*;
import com.petshop.service.his.HisDrugService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

/**
 * HIS 药品管理 Controller
 * 提供药品、药品分类、库存、出入库等管理接口
 */
@Tag(name = "HIS 药品管理", description = "药品管理相关接口")
@RestController
@RequestMapping("/api/merchant/his")
@RequiredArgsConstructor
public class HisDrugController {

    private final HisDrugService drugService;

    @Operation(summary = "获取药品分类列表", description = "获取药品分类列表，支持父级分类筛选")
    @GetMapping("/drug-categories")
    public ApiResponse<?> getDrugCategories(
            @Parameter(description = "父分类 ID") @RequestParam(required = false) Long parentId,
            @Parameter(description = "状态筛选") @RequestParam(required = false) String status,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        Long merchantId = getMerchantId(userDetails);
        return drugService.getDrugCategories(merchantId, parentId, status);
    }

    @Operation(summary = "创建药品分类", description = "新增药品分类")
    @PostMapping("/drug-categories")
    public ApiResponse<?> createDrugCategory(
            @RequestBody HisDrugCategory category,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        Long merchantId = getMerchantId(userDetails);
        category.setMerchantId(merchantId);
        return drugService.createDrugCategory(category);
    }

    @Operation(summary = "更新药品分类", description = "更新药品分类信息")
    @PutMapping("/drug-categories/{id}")
    public ApiResponse<?> updateDrugCategory(
            @PathVariable Long id,
            @RequestBody HisDrugCategory category) {
        category.setId(id);
        return drugService.updateDrugCategory(category);
    }

    @Operation(summary = "删除药品分类", description = "删除药品分类")
    @DeleteMapping("/drug-categories/{id}")
    public ApiResponse<?> deleteDrugCategory(
            @Parameter(description = "药品分类 ID") @PathVariable Long id) {
        return drugService.deleteDrugCategory(id);
    }

    @Operation(summary = "创建药品", description = "新增药品信息")
    @PostMapping("/drugs")
    public ApiResponse<?> createDrug(
            @RequestBody HisDrug drug,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        Long merchantId = getMerchantId(userDetails);
        drug.setMerchantId(merchantId);
        return drugService.createDrug(drug);
    }

    @Operation(summary = "更新药品", description = "更新药品信息")
    @PutMapping("/drugs/{id}")
    public ApiResponse<?> updateDrug(
            @PathVariable Long id,
            @RequestBody HisDrug drug) {
        drug.setId(id);
        return drugService.updateDrug(drug);
    }

    @Operation(summary = "获取药品列表", description = "获取药品列表，支持分类、关键字筛选")
    @GetMapping("/drugs")
    public ApiResponse<?> getDrugs(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "分类 ID") @RequestParam(required = false) Long categoryId,
            @Parameter(description = "搜索关键字") @RequestParam(required = false) String keyword,
            @Parameter(description = "状态筛选") @RequestParam(required = false) String status,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        Long merchantId = getMerchantId(userDetails);
        return drugService.getDrugs(merchantId, categoryId, keyword, status, page, size);
    }

    @Operation(summary = "获取药品详情", description = "根据 ID 获取药品详细信息")
    @GetMapping("/drugs/{id}")
    public ApiResponse<?> getDrug(
            @Parameter(description = "药品 ID") @PathVariable Long id) {
        return drugService.getDrugById(id);
    }

    @Operation(summary = "删除药品", description = "删除药品")
    @DeleteMapping("/drugs/{id}")
    public ApiResponse<?> deleteDrug(
            @Parameter(description = "药品 ID") @PathVariable Long id) {
        return drugService.deleteDrug(id);
    }

    @Operation(summary = "获取药品库存列表", description = "获取药品库存列表")
    @GetMapping("/drug-inventory")
    public ApiResponse<?> getDrugInventory(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "药品 ID") @RequestParam(required = false) Long drugId,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        Long merchantId = getMerchantId(userDetails);
        return drugService.getDrugInventory(merchantId, drugId, page, size);
    }

    @Operation(summary = "获取药品库存详情", description = "根据 ID 获取药品库存详细信息")
    @GetMapping("/drug-inventory/{id}")
    public ApiResponse<?> getDrugInventoryById(
            @Parameter(description = "库存 ID") @PathVariable Long id) {
        return drugService.getDrugInventoryById(id);
    }

    @Operation(summary = "创建药品入库", description = "创建药品入库单")
    @PostMapping("/drug-inbound")
    public ApiResponse<?> createDrugInbound(
            @RequestBody HisDrugInbound inbound,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        Long merchantId = getMerchantId(userDetails);
        inbound.setMerchantId(merchantId);
        return drugService.createDrugInbound(inbound);
    }

    @Operation(summary = "获取药品入库列表", description = "获取药品入库记录列表")
    @GetMapping("/drug-inbound")
    public ApiResponse<?> getDrugInbounds(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "药品 ID") @RequestParam(required = false) Long drugId,
            @Parameter(description = "状态筛选") @RequestParam(required = false) String status,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        Long merchantId = getMerchantId(userDetails);
        return drugService.getDrugInbounds(merchantId, drugId, status, page, size);
    }

    @Operation(summary = "确认药品入库", description = "确认药品入库")
    @PostMapping("/drug-inbound/{id}/confirm")
    public ApiResponse<?> confirmDrugInbound(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        Long inspectorId = getUserId(userDetails);
        return drugService.confirmDrugInbound(id, inspectorId);
    }

    @Operation(summary = "创建药品出库", description = "创建药品出库单")
    @PostMapping("/drug-outbound")
    public ApiResponse<?> createDrugOutbound(
            @RequestBody HisDrugOutbound outbound,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        Long merchantId = getMerchantId(userDetails);
        outbound.setMerchantId(merchantId);
        return drugService.createDrugOutbound(outbound);
    }

    @Operation(summary = "获取药品出库列表", description = "获取药品出库记录列表")
    @GetMapping("/drug-outbound")
    public ApiResponse<?> getDrugOutbounds(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "药品 ID") @RequestParam(required = false) Long drugId,
            @Parameter(description = "状态筛选") @RequestParam(required = false) String status,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        Long merchantId = getMerchantId(userDetails);
        return drugService.getDrugOutbounds(merchantId, drugId, status, page, size);
    }

    @Operation(summary = "确认药品出库", description = "确认药品出库")
    @PostMapping("/drug-outbound/{id}/confirm")
    public ApiResponse<?> confirmDrugOutbound(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        Long senderId = getUserId(userDetails);
        return drugService.confirmDrugOutbound(id, senderId);
    }

    @Operation(summary = "获取库存预警列表", description = "获取药品库存预警列表")
    @GetMapping("/drug-stock-warnings")
    public ApiResponse<?> getDrugStockWarnings(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "预警类型") @RequestParam(required = false) String warningType,
            @Parameter(description = "处理状态") @RequestParam(required = false) String handleStatus,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        Long merchantId = getMerchantId(userDetails);
        return drugService.getDrugStockWarnings(merchantId, warningType, handleStatus, page, size);
    }

    @Operation(summary = "获取有效期预警列表", description = "获取药品有效期预警列表")
    @GetMapping("/drug-expiry-warnings")
    public ApiResponse<?> getDrugExpiryWarnings(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "预警天数", example = "30") @RequestParam(defaultValue = "30") Integer days,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        Long merchantId = getMerchantId(userDetails);
        return drugService.getDrugExpiryWarnings(merchantId, days, page, size);
    }

    @Operation(summary = "处理库存预警", description = "处理药品库存预警")
    @PostMapping("/drug-stock-warnings/{id}/handle")
    public ApiResponse<?> handleStockWarning(
            @PathVariable Long id,
            @Parameter(description = "处理状态") @RequestParam String handleStatus,
            @Parameter(description = "处理说明") @RequestParam(required = false) String description,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        Long handlerId = getUserId(userDetails);
        return drugService.handleStockWarning(id, handleStatus, description, handlerId);
    }

    @Operation(summary = "处方审核", description = "审核处方")
    @PostMapping("/prescription-audit")
    public ApiResponse<?> auditPrescription(
            @Parameter(description = "处方 ID") @RequestParam Long prescriptionId,
            @Parameter(description = "审核状态") @RequestParam String status,
            @Parameter(description = "审核意见") @RequestParam(required = false) String reason,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        Long auditorId = getUserId(userDetails);
        return drugService.auditPrescription(prescriptionId, status, reason, auditorId);
    }

    @Operation(summary = "获取药品统计信息", description = "获取药品统计数据")
    @GetMapping("/drug-stats")
    public ApiResponse<?> getDrugStats(
            @Parameter(description = "开始日期") @RequestParam(required = false) String startDate,
            @Parameter(description = "结束日期") @RequestParam(required = false) String endDate,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        Long merchantId = getMerchantId(userDetails);
        return drugService.getDrugStats(merchantId, startDate, endDate);
    }

    /**
     * 从 UserDetails 中获取商家 ID
     */
    private Long getMerchantId(UserDetails userDetails) {
        // 实际项目中需要从 token 或 session 中获取商家 ID
        // 这里简化处理
        return 1L; // TODO: 实现真实的商家 ID 获取逻辑
    }

    /**
     * 从 UserDetails 中获取用户 ID
     */
    private Long getUserId(UserDetails userDetails) {
        // 实际项目中需要从 token 或 session 中获取用户 ID
        return 1L; // TODO: 实现真实的用户 ID 获取逻辑
    }
}
