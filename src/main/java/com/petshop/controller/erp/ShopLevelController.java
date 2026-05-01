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
    @Operation(summary = "分页查询店铺等级列表", description = "支持按关键字筛选")
    public ApiResponse<Map<String, Object>> getList(
            @Parameter(description = "搜索关键字") @RequestParam(required = false) String keyword,
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") Integer pageNum,
            @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") Integer pageSize) {
        return shopLevelService.getShopLevelPage(keyword, pageNum, pageSize);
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
    public ApiResponse<String> update(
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

    @GetMapping("/configs")
    @Operation(summary = "查询所有等级配置", description = "获取所有启用的店铺等级配置信息")
    public ApiResponse<List<ShopLevel>> getLevelConfigs() {
        return shopLevelService.getEnabledShopLevels();
    }
}
