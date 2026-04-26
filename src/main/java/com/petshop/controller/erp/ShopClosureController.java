package com.petshop.controller.erp;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.ShopClosure;
import com.petshop.service.erp.shop.ShopClosureService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * 店铺关闭管理 Controller
 */
@RestController
@RequestMapping("/api/admin/erp/shop-closure")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "店铺关闭管理", description = "店铺申请关闭、强制关闭管理")
public class ShopClosureController {

    @Autowired
    private ShopClosureService shopClosureService;

    /**
     * 分页查询店铺关闭列表
     */
    @GetMapping("/list")
    @Operation(summary = "分页查询店铺关闭列表", description = "支持按店铺 ID、关闭类型、处理状态筛选")
    public ApiResponse<Map<String, Object>> getList(
            @Parameter(description = "店铺 ID") @RequestParam(required = false) Long shopId,
            @Parameter(description = "关闭类型：1-主动申请，2-违规关闭，3-合同到期，4-其他原因") @RequestParam(required = false) Integer closureType,
            @Parameter(description = "处理状态：0-待审核，1-审核中，2-已通过，3-已驳回，4-已关闭") @RequestParam(required = false) Integer status,
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") Integer pageNum,
            @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") Integer pageSize) {
        return shopClosureService.getShopClosurePage(shopId, closureType, status, pageNum, pageSize);
    }

    /**
     * 查询店铺关闭详情
     */
    @GetMapping("/{id}")
    @Operation(summary = "查询店铺关闭详情", description = "根据关闭申请 ID 查询详细信息")
    public ApiResponse<ShopClosure> getDetail(
            @Parameter(description = "关闭申请 ID") @PathVariable Long id) {
        return shopClosureService.getShopClosureDetail(id);
    }

    /**
     * 创建店铺关闭申请
     */
    @PostMapping("/create")
    @Operation(summary = "创建店铺关闭申请", description = "新增店铺关闭申请")
    public ApiResponse<ShopClosure> create(
            @Parameter(description = "店铺关闭信息") @RequestBody ShopClosure shopClosure) {
        return shopClosureService.createShopClosure(shopClosure);
    }

    /**
     * 更新店铺关闭申请
     */
    @PutMapping("/update")
    @Operation(summary = "更新店铺关闭申请", description = "修改店铺关闭申请信息")
    public ApiResponse<ShopClosure> update(
            @Parameter(description = "店铺关闭信息") @RequestBody ShopClosure shopClosure) {
        return shopClosureService.updateShopClosure(shopClosure);
    }

    /**
     * 删除店铺关闭申请
     */
    @DeleteMapping("/{id}")
    @Operation(summary = "删除店铺关闭申请", description = "删除指定的店铺关闭申请")
    public ApiResponse<String> delete(
            @Parameter(description = "关闭申请 ID") @PathVariable Long id) {
        return shopClosureService.deleteShopClosure(id);
    }

    /**
     * 审核通过
     */
    @PutMapping("/{id}/approve")
    @Operation(summary = "审核通过", description = "审核通过店铺关闭申请")
    public ApiResponse<String> approve(
            @Parameter(description = "关闭申请 ID") @PathVariable Long id,
            @Parameter(description = "审核意见") @RequestParam(required = false) String opinion) {
        return shopClosureService.auditClosure(id, true, opinion);
    }

    /**
     * 审核拒绝
     */
    @PutMapping("/{id}/reject")
    @Operation(summary = "审核拒绝", description = "审核驳回店铺关闭申请")
    public ApiResponse<String> reject(
            @Parameter(description = "关闭申请 ID") @PathVariable Long id,
            @Parameter(description = "拒绝原因") @RequestParam String reason) {
        return shopClosureService.auditClosure(id, false, reason);
    }

    /**
     * 执行关店
     */
    @PutMapping("/{id}/execute")
    @Operation(summary = "执行关店", description = "执行店铺关闭操作")
    public ApiResponse<String> executeClosure(
            @Parameter(description = "关闭申请 ID") @PathVariable Long id,
            @Parameter(description = "交接说明") @RequestParam(required = false) String handoverNote) {
        return shopClosureService.executeShopClosure(id, handoverNote);
    }

    /**
     * 查询待处理关闭申请
     */
    @GetMapping("/pending")
    @Operation(summary = "查询待处理关闭申请", description = "获取所有待处理的店铺关闭申请")
    public ApiResponse<List<ShopClosure>> getPendingClosures() {
        return shopClosureService.getPendingShopClosures();
    }

    /**
     * 统计关闭数据
     */
    @GetMapping("/statistics")
    @Operation(summary = "统计关闭数据", description = "统计店铺关闭数据")
    public ApiResponse<Map<String, Object>> getStatistics() {
        return shopClosureService.getClosureStatistics();
    }
}
