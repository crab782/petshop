package com.petshop.controller.erp;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.ShopLevel;
import com.petshop.service.erp.shop.ShopLevelService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * 店铺等级管理 Controller
 */
@RestController
@RequestMapping("/api/admin/erp/shop-level")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "店铺等级管理", description = "店铺等级评定、升降级管理")
public class ShopLevelController {

    @Autowired
    private ShopLevelService shopLevelService;

    /**
     * 分页查询店铺等级列表
     */
    @GetMapping("/list")
    @Operation(summary = "分页查询店铺等级列表", description = "支持按等级名称、店铺 ID 筛选")
    public ApiResponse<Map<String, Object>> getList(
            @Parameter(description = "店铺 ID") @RequestParam(required = false) Long shopId,
            @Parameter(description = "等级：1-五星，2-四星，3-三星，4-二星，5-一星") @RequestParam(required = false) Integer level,
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") Integer pageNum,
            @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") Integer pageSize) {
        return shopLevelService.getShopLevelPage(shopId, level, pageNum, pageSize);
    }

    /**
     * 查询店铺等级详情
     */
    @GetMapping("/{id}")
    @Operation(summary = "查询店铺等级详情", description = "根据等级 ID 查询详细信息")
    public ApiResponse<ShopLevel> getDetail(
            @Parameter(description = "等级 ID") @PathVariable Long id) {
        return shopLevelService.getShopLevelDetail(id);
    }

    /**
     * 创建店铺等级记录
     */
    @PostMapping("/create")
    @Operation(summary = "创建店铺等级记录", description = "新增店铺等级评定")
    public ApiResponse<ShopLevel> create(
            @Parameter(description = "店铺等级信息") @RequestBody ShopLevel shopLevel) {
        return shopLevelService.createShopLevel(shopLevel);
    }

    /**
     * 更新店铺等级
     */
    @PutMapping("/update")
    @Operation(summary = "更新店铺等级", description = "修改店铺等级信息")
    public ApiResponse<ShopLevel> update(
            @Parameter(description = "店铺等级信息") @RequestBody ShopLevel shopLevel) {
        return shopLevelService.updateShopLevel(shopLevel);
    }

    /**
     * 删除店铺等级
     */
    @DeleteMapping("/{id}")
    @Operation(summary = "删除店铺等级", description = "删除指定的店铺等级记录")
    public ApiResponse<String> delete(
            @Parameter(description = "等级 ID") @PathVariable Long id) {
        return shopLevelService.deleteShopLevel(id);
    }

    /**
     * 调整店铺等级
     */
    @PutMapping("/{id}/adjust")
    @Operation(summary = "调整店铺等级", description = "手动调整店铺等级（升级或降级）")
    public ApiResponse<String> adjustLevel(
            @Parameter(description = "等级 ID") @PathVariable Long id,
            @Parameter(description = "调整类型：1-升级，2-降级") @RequestParam Integer adjustType,
            @Parameter(description = "调整原因") @RequestParam String reason) {
        return shopLevelService.adjustShopLevel(id, adjustType, reason);
    }

    /**
     * 批量评定店铺等级
     */
    @PostMapping("/batch-evaluate")
    @Operation(summary = "批量评定店铺等级", description = "系统自动批量评定店铺等级")
    public ApiResponse<String> batchEvaluate() {
        return shopLevelService.batchEvaluateShopLevels();
    }

    /**
     * 查询所有等级配置
     */
    @GetMapping("/configs")
    @Operation(summary = "查询所有等级配置", description = "获取所有店铺等级配置信息")
    public ApiResponse<List<ShopLevel>> getLevelConfigs() {
        return shopLevelService.getAllLevelConfigs();
    }
}
