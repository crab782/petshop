package com.petshop.controller.erp;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.ProductAudit;
import com.petshop.service.erp.product.ProductAuditService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * 商品审核管理 Controller
 */
@RestController
@RequestMapping("/api/admin/erp/product-audit")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "商品审核管理", description = "商品上架、变更、重新上架等审核操作")
public class ProductAuditController {

    @Autowired
    private ProductAuditService productAuditService;

    /**
     * 分页查询商品审核列表
     */
    @GetMapping("/list")
    @Operation(summary = "分页查询商品审核列表", description = "支持按关键字、审核状态、商家 ID 筛选")
    public ApiResponse<Map<String, Object>> getList(
            @Parameter(description = "搜索关键字") @RequestParam(required = false) String keyword,
            @Parameter(description = "审核状态：0-待审核，1-审核中，2-审核通过，3-审核驳回") @RequestParam(required = false) Integer auditStatus,
            @Parameter(description = "商家 ID") @RequestParam(required = false) Long merchantId,
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") Integer pageNum,
            @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") Integer pageSize) {
        return productAuditService.getProductAuditPage(keyword, auditStatus, merchantId, pageNum, pageSize);
    }

    /**
     * 查询商品审核详情
     */
    @GetMapping("/{id}")
    @Operation(summary = "查询商品审核详情", description = "根据审核 ID 查询详细信息")
    public ApiResponse<ProductAudit> getDetail(
            @Parameter(description = "审核 ID") @PathVariable Long id) {
        return productAuditService.getProductAuditDetail(id);
    }

    /**
     * 创建商品审核记录
     */
    @PostMapping("/create")
    @Operation(summary = "创建商品审核记录", description = "新增商品审核申请")
    public ApiResponse<ProductAudit> create(
            @Parameter(description = "商品审核信息") @RequestBody ProductAudit productAudit) {
        return productAuditService.createProductAudit(productAudit);
    }

    /**
     * 审核通过
     */
    @PutMapping("/{id}/approve")
    @Operation(summary = "审核通过", description = "审核通过商品申请")
    public ApiResponse<String> approve(
            @Parameter(description = "审核 ID") @PathVariable Long id,
            @Parameter(description = "审核意见") @RequestParam(required = false) String opinion) {
        return productAuditService.auditProduct(id, true, opinion);
    }

    /**
     * 审核拒绝
     */
    @PutMapping("/{id}/reject")
    @Operation(summary = "审核拒绝", description = "审核驳回商品申请")
    public ApiResponse<String> reject(
            @Parameter(description = "审核 ID") @PathVariable Long id,
            @Parameter(description = "拒绝原因") @RequestParam String reason) {
        return productAuditService.auditProduct(id, false, reason);
    }

    /**
     * 查询待审核商品列表
     */
    @GetMapping("/pending")
    @Operation(summary = "查询待审核商品列表", description = "获取所有待审核的商品申请")
    public ApiResponse<List<ProductAudit>> getPendingAudits() {
        return productAuditService.getPendingProductAudits();
    }

    /**
     * 查询商品历史审核记录
     */
    @GetMapping("/product/{productId}/history")
    @Operation(summary = "查询商品历史审核记录", description = "获取商品的所有历史审核记录")
    public ApiResponse<List<ProductAudit>> getHistory(
            @Parameter(description = "商品 ID") @PathVariable Long productId) {
        return productAuditService.getProductAuditHistory(productId);
    }

    /**
     * 批量审核商品
     */
    @PostMapping("/batch-audit")
    @Operation(summary = "批量审核商品", description = "批量审核通过或驳回商品申请")
    public ApiResponse<String> batchAudit(
            @Parameter(description = "审核 ID 列表") @RequestBody List<Long> ids,
            @Parameter(description = "是否通过") @RequestParam Boolean approved,
            @Parameter(description = "审核意见") @RequestParam(required = false) String opinion) {
        return productAuditService.batchAuditProduct(ids, approved, opinion);
    }
}
