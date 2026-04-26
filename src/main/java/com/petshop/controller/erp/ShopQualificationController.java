package com.petshop.controller.erp;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.ShopQualification;
import com.petshop.service.erp.shop.ShopQualificationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

/**
 * 店铺资质管理 Controller
 */
@RestController
@RequestMapping("/api/admin/erp/shop-qualification")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "店铺资质管理", description = "店铺经营资质、证书等管理")
public class ShopQualificationController {

    @Autowired
    private ShopQualificationService shopQualificationService;

    /**
     * 分页查询店铺资质列表
     */
    @GetMapping("/list")
    @Operation(summary = "分页查询店铺资质列表", description = "支持按店铺名称、资质类型筛选")
    public ApiResponse<Map<String, Object>> getList(
            @Parameter(description = "店铺 ID") @RequestParam(required = false) Long shopId,
            @Parameter(description = "资质类型：1-营业执照，2-经营许可证，3-品牌授权，4-其他证书") @RequestParam(required = false) Integer qualificationType,
            @Parameter(description = "审核状态：0-待审核，1-有效，2-过期，3-驳回") @RequestParam(required = false) Integer status,
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") Integer pageNum,
            @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") Integer pageSize) {
        return shopQualificationService.getShopQualificationPage(shopId, qualificationType, status, pageNum, pageSize);
    }

    /**
     * 查询店铺资质详情
     */
    @GetMapping("/{id}")
    @Operation(summary = "查询店铺资质详情", description = "根据资质 ID 查询详细信息")
    public ApiResponse<ShopQualification> getDetail(
            @Parameter(description = "资质 ID") @PathVariable Long id) {
        return shopQualificationService.getShopQualificationDetail(id);
    }

    /**
     * 创建店铺资质记录
     */
    @PostMapping("/create")
    @Operation(summary = "创建店铺资质记录", description = "新增店铺资质认证")
    public ApiResponse<ShopQualification> create(
            @Parameter(description = "店铺资质信息") @RequestBody ShopQualification shopQualification) {
        return shopQualificationService.createShopQualification(shopQualification);
    }

    /**
     * 更新店铺资质
     */
    @PutMapping("/update")
    @Operation(summary = "更新店铺资质", description = "修改店铺资质信息")
    public ApiResponse<ShopQualification> update(
            @Parameter(description = "店铺资质信息") @RequestBody ShopQualification shopQualification) {
        return shopQualificationService.updateShopQualification(shopQualification);
    }

    /**
     * 删除店铺资质
     */
    @DeleteMapping("/{id}")
    @Operation(summary = "删除店铺资质", description = "删除指定的店铺资质记录")
    public ApiResponse<String> delete(
            @Parameter(description = "资质 ID") @PathVariable Long id) {
        return shopQualificationService.deleteShopQualification(id);
    }

    /**
     * 审核通过
     */
    @PutMapping("/{id}/approve")
    @Operation(summary = "审核通过", description = "审核通过店铺资质")
    public ApiResponse<String> approve(
            @Parameter(description = "资质 ID") @PathVariable Long id,
            @Parameter(description = "审核意见") @RequestParam(required = false) String opinion) {
        return shopQualificationService.auditQualification(id, true, opinion);
    }

    /**
     * 审核拒绝
     */
    @PutMapping("/{id}/reject")
    @Operation(summary = "审核拒绝", description = "审核驳回店铺资质")
    public ApiResponse<String> reject(
            @Parameter(description = "资质 ID") @PathVariable Long id,
            @Parameter(description = "拒绝原因") @RequestParam String reason) {
        return shopQualificationService.auditQualification(id, false, reason);
    }

    /**
     * 查询即将过期的资质
     */
    @GetMapping("/expiring")
    @Operation(summary = "查询即将过期的资质", description = "获取指定天数内即将过期的店铺资质")
    public ApiResponse<List<ShopQualification>> getExpiringQualifications(
            @Parameter(description = "天数") @RequestParam(defaultValue = "30") Integer days) {
        return shopQualificationService.getExpiringQualifications(days);
    }

    /**
     * 查询店铺的资质列表
     */
    @GetMapping("/shop/{shopId}")
    @Operation(summary = "查询店铺的资质列表", description = "获取指定店铺的所有资质")
    public ApiResponse<List<ShopQualification>> getShopQualifications(
            @Parameter(description = "店铺 ID") @PathVariable Long shopId) {
        return shopQualificationService.getShopQualifications(shopId);
    }

    /**
     * 上传资质图片
     */
    @PostMapping("/upload")
    @Operation(summary = "上传资质图片", description = "上传资质证书图片")
    public ApiResponse<Map<String, String>> uploadImage(
            @Parameter(description = "资质图片文件") @RequestParam("file") MultipartFile file) {
        return shopQualificationService.uploadQualificationImage(file);
    }

    /**
     * 批量删除资质
     */
    @DeleteMapping("/batch")
    @Operation(summary = "批量删除资质", description = "批量删除指定的店铺资质")
    public ApiResponse<String> batchDelete(
            @Parameter(description = "资质 ID 列表") @RequestParam List<Long> ids) {
        return shopQualificationService.batchDelete(ids);
    }

    /**
     * 统计资质数据
     */
    @GetMapping("/statistics")
    @Operation(summary = "统计资质数据", description = "统计店铺资质的数量、状态分布等")
    public ApiResponse<Map<String, Object>> getStatistics(
            @Parameter(description = "店铺 ID") @RequestParam(required = false) Long shopId) {
        return shopQualificationService.getStatistics(shopId);
    }

    /**
     * 查询已过期的资质
     */
    @GetMapping("/expired")
    @Operation(summary = "查询已过期的资质", description = "获取所有已过期的店铺资质")
    public ApiResponse<List<ShopQualification>> getExpiredQualifications() {
        return shopQualificationService.getExpiredQualifications();
    }

    /**
     * 更新资质状态
     */
    @PutMapping("/{id}/status")
    @Operation(summary = "更新资质状态", description = "手动更新资质状态")
    public ApiResponse<String> updateStatus(
            @Parameter(description = "资质 ID") @PathVariable Long id,
            @Parameter(description = "状态：0-无效，1-有效，2-过期") @RequestParam Integer status) {
        return shopQualificationService.updateStatus(id, status);
    }

    /**
     * 查询待审核的资质
     */
    @GetMapping("/pending")
    @Operation(summary = "查询待审核的资质", description = "获取所有待审核的店铺资质")
    public ApiResponse<List<ShopQualification>> getPendingQualifications() {
        return shopQualificationService.getPendingQualifications();
    }
}
