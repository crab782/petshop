package com.petshop.controller.erp;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.ProductQuality;
import com.petshop.service.erp.product.ProductQualityService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * 商品质量管理 Controller
 */
@RestController
@RequestMapping("/api/admin/erp/product-quality")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "商品质量管理", description = "商品质量检测、质检报告管理")
public class ProductQualityController {

    @Autowired
    private ProductQualityService productQualityService;

    /**
     * 分页查询商品质检列表
     */
    @GetMapping("/list")
    @Operation(summary = "分页查询商品质检列表", description = "支持按商品 ID、质检状态、质检类型筛选")
    public ApiResponse<Map<String, Object>> getList(
            @Parameter(description = "商品 ID") @RequestParam(required = false) Long productId,
            @Parameter(description = "质检类型：1-入库质检，2-定期抽检，3-投诉质检，4-其他质检") @RequestParam(required = false) Integer qualityType,
            @Parameter(description = "质检状态：0-待质检，1-质检中，2-合格，3-不合格") @RequestParam(required = false) Integer status,
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") Integer pageNum,
            @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") Integer pageSize) {
        return productQualityService.getProductQualityPage(productId, qualityType, status, pageNum, pageSize);
    }

    /**
     * 查询商品质检详情
     */
    @GetMapping("/{id}")
    @Operation(summary = "查询商品质检详情", description = "根据质检 ID 查询详细信息")
    public ApiResponse<ProductQuality> getDetail(
            @Parameter(description = "质检 ID") @PathVariable Long id) {
        return productQualityService.getProductQualityDetail(id);
    }

    /**
     * 创建商品质检记录
     */
    @PostMapping("/create")
    @Operation(summary = "创建商品质检记录", description = "新增商品质检任务")
    public ApiResponse<ProductQuality> create(
            @Parameter(description = "商品质检信息") @RequestBody ProductQuality productQuality) {
        return productQualityService.createProductQuality(productQuality);
    }

    /**
     * 更新商品质检
     */
    @PutMapping("/update")
    @Operation(summary = "更新商品质检", description = "修改商品质检信息")
    public ApiResponse<ProductQuality> update(
            @Parameter(description = "商品质检信息") @RequestBody ProductQuality productQuality) {
        return productQualityService.updateProductQuality(productQuality);
    }

    /**
     * 删除商品质检
     */
    @DeleteMapping("/{id}")
    @Operation(summary = "删除商品质检", description = "删除指定的商品质检记录")
    public ApiResponse<String> delete(
            @Parameter(description = "质检 ID") @PathVariable Long id) {
        return productQualityService.deleteProductQuality(id);
    }

    /**
     * 提交质检结果
     */
    @PutMapping("/{id}/submit-result")
    @Operation(summary = "提交质检结果", description = "提交商品质检结果")
    public ApiResponse<String> submitResult(
            @Parameter(description = "质检 ID") @PathVariable Long id,
            @Parameter(description = "是否合格") @RequestParam Boolean passed,
            @Parameter(description = "质检分数") @RequestParam Double score,
            @Parameter(description = "质检说明") @RequestParam String description,
            @Parameter(description = "质检报告 URL") @RequestParam(required = false) String reportUrl) {
        return productQualityService.submitQualityResult(id, passed, score, description, reportUrl);
    }

    /**
     * 查询商品质检历史
     */
    @GetMapping("/product/{productId}/history")
    @Operation(summary = "查询商品质检历史", description = "获取商品的所有历史质检记录")
    public ApiResponse<List<ProductQuality>> getProductHistory(
            @Parameter(description = "商品 ID") @PathVariable Long productId) {
        return productQualityService.getProductQualityHistory(productId);
    }

    /**
     * 统计质检数据
     */
    @GetMapping("/statistics")
    @Operation(summary = "统计质检数据", description = "统计商品质检数据")
    public ApiResponse<Map<String, Object>> getStatistics(
            @Parameter(description = "商品 ID") @RequestParam(required = false) Long productId) {
        return productQualityService.getQualityStatistics(productId);
    }

    /**
     * 查询不合格商品列表
     */
    @GetMapping("/unqualified")
    @Operation(summary = "查询不合格商品列表", description = "获取所有质检不合格的商品")
    public ApiResponse<List<ProductQuality>> getUnqualifiedProducts() {
        return productQualityService.getUnqualifiedProducts();
    }
}
