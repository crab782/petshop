package com.petshop.controller.erp;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.ShopViolation;
import com.petshop.service.erp.shop.ShopViolationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * 店铺违规管理 Controller
 */
@RestController
@RequestMapping("/api/admin/erp/shop-violation")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "店铺违规管理", description = "店铺违规记录、处罚管理")
public class ShopViolationController {

    @Autowired
    private ShopViolationService shopViolationService;

    /**
     * 分页查询店铺违规列表
     */
    @GetMapping("/list")
    @Operation(summary = "分页查询店铺违规列表", description = "支持按店铺 ID、违规类型、处理状态筛选")
    public ApiResponse<Map<String, Object>> getList(
            @Parameter(description = "店铺 ID") @RequestParam(required = false) Long shopId,
            @Parameter(description = "违规类型：1-虚假宣传，2-售假，3-服务投诉，4-超时发货，5-其他违规") @RequestParam(required = false) Integer violationType,
            @Parameter(description = "处理状态：0-待处理，1-处理中，2-已处理，3-已申诉") @RequestParam(required = false) Integer status,
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") Integer pageNum,
            @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") Integer pageSize) {
        return shopViolationService.getShopViolationPage(shopId, violationType, status, pageNum, pageSize);
    }

    /**
     * 查询店铺违规详情
     */
    @GetMapping("/{id}")
    @Operation(summary = "查询店铺违规详情", description = "根据违规 ID 查询详细信息")
    public ApiResponse<ShopViolation> getDetail(
            @Parameter(description = "违规 ID") @PathVariable Long id) {
        return shopViolationService.getShopViolationDetail(id);
    }

    /**
     * 创建店铺违规记录
     */
    @PostMapping("/create")
    @Operation(summary = "创建店铺违规记录", description = "新增店铺违规记录")
    public ApiResponse<ShopViolation> create(
            @Parameter(description = "店铺违规信息") @RequestBody ShopViolation shopViolation) {
        return shopViolationService.createShopViolation(shopViolation);
    }

    /**
     * 更新店铺违规
     */
    @PutMapping("/update")
    @Operation(summary = "更新店铺违规", description = "修改店铺违规信息")
    public ApiResponse<ShopViolation> update(
            @Parameter(description = "店铺违规信息") @RequestBody ShopViolation shopViolation) {
        return shopViolationService.updateShopViolation(shopViolation);
    }

    /**
     * 删除店铺违规
     */
    @DeleteMapping("/{id}")
    @Operation(summary = "删除店铺违规", description = "删除指定的店铺违规记录")
    public ApiResponse<String> delete(
            @Parameter(description = "违规 ID") @PathVariable Long id) {
        return shopViolationService.deleteShopViolation(id);
    }

    /**
     * 处理违规
     */
    @PutMapping("/{id}/process")
    @Operation(summary = "处理违规", description = "处理店铺违规并施加处罚")
    public ApiResponse<String> processViolation(
            @Parameter(description = "违规 ID") @PathVariable Long id,
            @Parameter(description = "处罚类型：1-警告，2-罚款，3-下架商品，4-停业整顿，5-关店") @RequestParam Integer penaltyType,
            @Parameter(description = "处罚金额") @RequestParam(required = false) Double penaltyAmount,
            @Parameter(description = "处理说明") @RequestParam String description) {
        return shopViolationService.processViolation(id, penaltyType, penaltyAmount, description);
    }

    /**
     * 处理申诉
     */
    @PutMapping("/{id}/appeal")
    @Operation(summary = "处理申诉", description = "处理店铺违规申诉")
    public ApiResponse<String> processAppeal(
            @Parameter(description = "违规 ID") @PathVariable Long id,
            @Parameter(description = "是否通过申诉") @RequestParam Boolean approved,
            @Parameter(description = "申诉处理意见") @RequestParam String opinion) {
        return shopViolationService.processAppeal(id, approved, opinion);
    }

    /**
     * 查询店铺违规历史
     */
    @GetMapping("/shop/{shopId}/history")
    @Operation(summary = "查询店铺违规历史", description = "获取店铺的所有违规历史记录")
    public ApiResponse<List<ShopViolation>> getShopHistory(
            @Parameter(description = "店铺 ID") @PathVariable Long shopId) {
        return shopViolationService.getShopViolationHistory(shopId);
    }

    /**
     * 统计违规数据
     */
    @GetMapping("/statistics")
    @Operation(summary = "统计违规数据", description = "统计店铺违规数据")
    public ApiResponse<Map<String, Object>> getStatistics(
            @Parameter(description = "店铺 ID") @RequestParam(required = false) Long shopId) {
        return shopViolationService.getViolationStatistics(shopId);
    }
}
