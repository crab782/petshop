package com.petshop.controller.erp;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.ShopAudit;
import com.petshop.service.erp.shop.ShopAuditService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * 店铺审核管理 Controller
 */
@RestController
@RequestMapping("/api/admin/erp/shop-audit")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "店铺审核管理", description = "店铺入驻、变更、续约等审核操作")
public class ShopAuditController {

    @Autowired
    private ShopAuditService shopAuditService;

    /**
     * 分页查询店铺审核列表
     */
    @GetMapping("/list")
    @Operation(summary = "分页查询店铺审核列表", description = "支持按关键字、审核类型、审核状态筛选")
    public ApiResponse<Map<String, Object>> getList(
            @Parameter(description = "搜索关键字") @RequestParam(required = false) String keyword,
            @Parameter(description = "审核类型：1-入驻审核，2-变更审核，3-续约审核") @RequestParam(required = false) Integer auditType,
            @Parameter(description = "审核状态：0-待审核，1-审核中，2-审核通过，3-审核驳回") @RequestParam(required = false) Integer auditStatus,
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") Integer pageNum,
            @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") Integer pageSize) {
        return shopAuditService.getShopAuditPage(keyword, auditType, auditStatus, pageNum, pageSize);
    }

    /**
     * 查询店铺审核详情
     */
    @GetMapping("/{id}")
    @Operation(summary = "查询店铺审核详情", description = "根据审核 ID 查询详细信息")
    public ApiResponse<ShopAudit> getDetail(
            @Parameter(description = "审核 ID") @PathVariable Long id) {
        return shopAuditService.getShopAuditDetail(id);
    }

    /**
     * 创建店铺审核记录
     */
    @PostMapping("/create")
    @Operation(summary = "创建店铺审核记录", description = "新增店铺审核申请")
    public ApiResponse<ShopAudit> create(
            @Parameter(description = "店铺审核信息") @RequestBody ShopAudit shopAudit) {
        return shopAuditService.createShopAudit(shopAudit);
    }

    /**
     * 审核通过
     */
    @PutMapping("/{id}/approve")
    @Operation(summary = "审核通过", description = "审核通过店铺申请")
    public ApiResponse<String> approve(
            @Parameter(description = "审核 ID") @PathVariable Long id,
            @Parameter(description = "审核意见") @RequestParam(required = false) String opinion) {
        return shopAuditService.auditShop(id, true, opinion);
    }

    /**
     * 审核拒绝
     */
    @PutMapping("/{id}/reject")
    @Operation(summary = "审核拒绝", description = "审核驳回店铺申请")
    public ApiResponse<String> reject(
            @Parameter(description = "审核 ID") @PathVariable Long id,
            @Parameter(description = "拒绝原因") @RequestParam String reason) {
        return shopAuditService.auditShop(id, false, reason);
    }

    /**
     * 查询待审核店铺列表
     */
    @GetMapping("/pending")
    @Operation(summary = "查询待审核店铺列表", description = "获取所有待审核的店铺申请")
    public ApiResponse<List<ShopAudit>> getPendingAudits() {
        return shopAuditService.getPendingShopAudits();
    }

    /**
     * 查询店铺历史审核记录
     */
    @GetMapping("/shop/{shopId}/history")
    @Operation(summary = "查询店铺历史审核记录", description = "获取店铺的所有历史审核记录")
    public ApiResponse<List<ShopAudit>> getHistory(
            @Parameter(description = "店铺 ID") @PathVariable Long shopId) {
        return shopAuditService.getShopAuditHistory(shopId);
    }
}
