package com.petshop.controller.erp;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.ProductPriceMonitor;
import com.petshop.service.erp.product.ProductPriceMonitorService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * 商品价格监控 Controller
 */
@RestController
@RequestMapping("/api/admin/erp/product-price-monitor")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "商品价格监控", description = "商品价格监控、异常价格预警")
public class ProductPriceMonitorController {

    @Autowired
    private ProductPriceMonitorService productPriceMonitorService;

    /**
     * 分页查询价格监控列表
     */
    @GetMapping("/list")
    @Operation(summary = "分页查询价格监控列表", description = "支持按商品 ID、监控状态筛选")
    public ApiResponse<Map<String, Object>> getList(
            @Parameter(description = "商品 ID") @RequestParam(required = false) Long productId,
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") Integer pageNum,
            @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") Integer pageSize) {
        return productPriceMonitorService.getProductPriceMonitorPage(productId, pageNum, pageSize);
    }

    /**
     * 查询价格监控详情
     */
    @GetMapping("/{id}")
    @Operation(summary = "查询价格监控详情", description = "根据监控 ID 查询详细信息")
    public ApiResponse<ProductPriceMonitor> getDetail(
            @Parameter(description = "监控 ID") @PathVariable Long id) {
        return productPriceMonitorService.getProductPriceMonitorDetail(id);
    }

    /**
     * 创建价格监控记录
     */
    @PostMapping("/create")
    @Operation(summary = "创建价格监控记录", description = "新增商品价格监控")
    public ApiResponse<ProductPriceMonitor> create(
            @Parameter(description = "商品价格监控信息") @RequestBody ProductPriceMonitor productPriceMonitor) {
        return productPriceMonitorService.createProductPriceMonitor(productPriceMonitor);
    }

    /**
     * 查询价格异常商品
     */
    @PostMapping("/{id}/record-change")
    @Operation(summary = "记录价格变动", description = "记录商品价格变动信息")
    public ApiResponse<String> recordPriceChange(
            @Parameter(description = "商品 ID") @RequestParam Long productId,
            @Parameter(description = "原价") @RequestParam Double oldPrice,
            @Parameter(description = "新价格") @RequestParam Double newPrice,
            @Parameter(description = "变动原因") @RequestParam String reason) {
        return productPriceMonitorService.recordPriceChange(productId, oldPrice, newPrice, reason);
    }

    /**
     * 查询价格异常商品
     */
    @GetMapping("/abnormal")
    @Operation(summary = "查询价格异常商品", description = "获取所有价格异常的商品")
    public ApiResponse<List<ProductPriceMonitor>> getAbnormalProducts(
            @Parameter(description = "价格波动阈值") @RequestParam(defaultValue = "20.0") Double threshold) {
        return productPriceMonitorService.getPriceAbnormalProducts(threshold);
    }

    /**
     * 查询商品价格历史
     */
    @GetMapping("/product/{productId}/history")
    @Operation(summary = "查询商品价格历史", description = "获取商品的历史价格记录")
    public ApiResponse<List<ProductPriceMonitor>> getPriceHistory(
            @Parameter(description = "商品 ID") @PathVariable Long productId,
            @Parameter(description = "天数") @RequestParam(defaultValue = "30") Integer days) {
        return productPriceMonitorService.getPriceTrend(productId, days);
    }

    /**
     * 查询最新价格
     */
    @GetMapping("/product/{productId}/current-price")
    @Operation(summary = "查询最新价格", description = "获取商品的最新价格")
    public ApiResponse<Double> getCurrentPrice(
            @Parameter(description = "商品 ID") @PathVariable Long productId) {
        return productPriceMonitorService.getCurrentPrice(productId);
    }

    /**
     * 批量记录价格
     */
    @PostMapping("/batch-record")
    @Operation(summary = "批量记录价格", description = "批量记录商品价格")
    public ApiResponse<String> batchRecord(
            @Parameter(description = "价格记录列表") @RequestBody List<ProductPriceMonitor> priceRecords) {
        return productPriceMonitorService.batchRecordPrices(priceRecords);
    }
}
