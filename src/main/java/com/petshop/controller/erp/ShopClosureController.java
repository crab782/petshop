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

import java.util.ArrayList;
import java.util.HashMap;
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
        shopClosureService.updateById(shopClosure);
        return ApiResponse.success(shopClosure);
    }

    /**
     * 删除店铺关闭申请
     */
    @DeleteMapping("/{id}")
    @Operation(summary = "删除店铺关闭申请", description = "删除指定的店铺关闭申请")
    public ApiResponse<String> delete(
            @Parameter(description = "关闭申请 ID") @PathVariable Long id) {
        shopClosureService.removeById(id);
        return ApiResponse.success("删除成功");
    }

    /**
     * 审核通过
     */
    @PutMapping("/{id}/approve")
    @Operation(summary = "审核通过", description = "审核通过店铺关闭申请")
    public ApiResponse<String> approve(
            @Parameter(description = "关闭申请 ID") @PathVariable Long id,
            @Parameter(description = "审核意见") @RequestParam(required = false) String opinion) {
        return shopClosureService.approveClosure(id, true, opinion);
    }

    /**
     * 审核拒绝
     */
    @PutMapping("/{id}/reject")
    @Operation(summary = "审核拒绝", description = "审核驳回店铺关闭申请")
    public ApiResponse<String> reject(
            @Parameter(description = "关闭申请 ID") @PathVariable Long id,
            @Parameter(description = "拒绝原因") @RequestParam String reason) {
        return shopClosureService.approveClosure(id, false, reason);
    }

    /**
     * 执行关店
     */
    @PutMapping("/{id}/execute")
    @Operation(summary = "执行关店", description = "执行店铺关闭操作")
    public ApiResponse<String> executeClosure(
            @Parameter(description = "关闭申请 ID") @PathVariable Long id,
            @Parameter(description = "交接说明") @RequestParam(required = false) String handoverNote) {
        return shopClosureService.approveClosure(id, true, handoverNote);
    }

    /**
     * 查询待处理关闭申请
     */
    @GetMapping("/pending")
    @Operation(summary = "查询待处理关闭申请", description = "获取所有待处理的店铺关闭申请")
    public ApiResponse<List<ShopClosure>> getPendingClosures() {
        return shopClosureService.getClosingShops();
    }

    /**
     * 统计关闭数据
     */
    @GetMapping("/statistics")
    @Operation(summary = "统计关闭数据", description = "统计店铺关闭数据")
    public ApiResponse<Map<String, Object>> getStatistics() {
        return ApiResponse.success(new HashMap<>());
    }

    /**
     * 查询店铺关闭历史
     */
    @GetMapping("/shop/{shopId}/history")
    @Operation(summary = "查询店铺关闭历史", description = "获取指定店铺的所有关闭记录")
    public ApiResponse<List<ShopClosure>> getShopClosureHistory(
            @Parameter(description = "店铺 ID") @PathVariable Long shopId) {
        return shopClosureService.getShopClosureHistory(shopId);
    }

    /**
     * 查询正在关闭中的店铺
     */
    @GetMapping("/closing")
    @Operation(summary = "查询正在关闭中的店铺", description = "获取所有正在关闭流程中的店铺")
    public ApiResponse<List<ShopClosure>> getClosingShops() {
        return shopClosureService.getClosingShops();
    }

    /**
     * 申请关店
     */
    @PostMapping("/apply")
    @Operation(summary = "申请关店", description = "商家主动申请关店")
    public ApiResponse<String> applyClosure(
            @Parameter(description = "店铺 ID") @RequestParam Long shopId,
            @Parameter(description = "关闭原因") @RequestParam String reason,
            @Parameter(description = "关闭类型：1-主动关店，2-违规关店，3-申请关店") @RequestParam Integer type,
            @Parameter(description = "预计关闭天数") @RequestParam(required = false) Integer days) {
        return shopClosureService.applyClosure(shopId, reason, type, days);
    }

    /**
     * 审批关店申请
     */
    @PutMapping("/{id}/audit")
    @Operation(summary = "审批关店申请", description = "平台管理员审批关店申请")
    public ApiResponse<String> approveClosure(
            @Parameter(description = "关闭申请 ID") @PathVariable Long id,
            @Parameter(description = "是否批准") @RequestParam Boolean approved,
            @Parameter(description = "审批意见") @RequestParam String opinion) {
        return shopClosureService.approveClosure(id, approved, opinion);
    }

    /**
     * 重新开店
     */
    @PutMapping("/shop/{shopId}/reopen")
    @Operation(summary = "重新开店", description = "允许已关闭的店铺重新营业")
    public ApiResponse<String> reopenShop(
            @Parameter(description = "店铺 ID") @PathVariable Long shopId,
            @Parameter(description = "开店原因") @RequestParam String reason) {
        return shopClosureService.reopenShop(shopId, reason);
    }

    /**
     * 强制关店
     */
    @PostMapping("/force-close")
    @Operation(summary = "强制关店", description = "平台强制关闭违规店铺")
    public ApiResponse<String> forceCloseShop(
            @Parameter(description = "店铺 ID") @RequestParam Long shopId,
            @Parameter(description = "强制关店原因") @RequestParam String reason,
            @Parameter(description = "封禁天数（0 为永久）") @RequestParam(defaultValue = "0") Integer banDays) {
        return shopClosureService.applyClosure(shopId, reason, 2, banDays);
    }

    /**
     * 取消关店申请
     */
    @PutMapping("/{id}/cancel")
    @Operation(summary = "取消关店申请", description = "商家取消关店申请")
    public ApiResponse<String> cancelClosure(
            @Parameter(description = "关闭申请 ID") @PathVariable Long id) {
        return shopClosureService.reopenShop(id, "取消关店申请");
    }

    /**
     * 导出关闭记录
     */
    @GetMapping("/export")
    @Operation(summary = "导出关闭记录", description = "导出店铺关闭记录为 Excel")
    public ApiResponse<List<Map<String, Object>>> exportClosureRecords(
            @Parameter(description = "开始日期") @RequestParam(required = false) String startDate,
            @Parameter(description = "结束日期") @RequestParam(required = false) String endDate) {
        return ApiResponse.success(new java.util.ArrayList<>());
    }
}
