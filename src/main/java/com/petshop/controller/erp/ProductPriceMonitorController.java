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
            @Parameter(description = "监控状态：0-正常，1-价格偏高，2-价格偏低，3-价格异常") @RequestParam(required = false) Integer monitorStatus,
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") Integer pageNum,
            @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") Integer pageSize) {
        return productPriceMonitorService.getProductPriceMonitorPage(productId, monitorStatus, pageNum, pageSize);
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
     * 更新价格监控
     */
    @PutMapping("/update")
    @Operation(summary = "更新价格监控", description = "修改商品价格监控信息")
    public ApiResponse<ProductPriceMonitor> update(
            @Parameter(description = "商品价格监控信息") @RequestBody ProductPriceMonitor productPriceMonitor) {
        return productPriceMonitorService.updateProductPriceMonitor(productPriceMonitor);
    }

    /**
     * 删除价格监控
     */
    @DeleteMapping("/{id}")
    @Operation(summary = "删除价格监控", description = "删除指定的商品价格监控记录")
    public ApiResponse<String> delete(
            @Parameter(description = "监控 ID") @PathVariable Long id) {
        return productPriceMonitorService.deleteProductPriceMonitor(id);
    }

    /**
     * 记录价格变动
     */
    @PostMapping("/{id}/record-change")
    @Operation(summary = "记录价格变动", description = "记录商品价格变动信息")
    public ApiResponse<String> recordPriceChange(
            @Parameter(description = "监控 ID") @PathVariable Long id,
            @Parameter(description = "新价格") @RequestParam Double newPrice,
            @Parameter(description = "变动原因") @RequestParam String reason) {
        return productPriceMonitorService.recordPriceChange(id, newPrice, reason);
    }

    /**
     * 查询价格异常商品
     */
    @GetMapping("/abnormal")
    @Operation(summary = "查询价格异常商品", description = "获取所有价格异常的商品")
    public ApiResponse<List<ProductPriceMonitor>> getAbnormalProducts() {
        return productPriceMonitorService.getAbnormalPriceProducts();
    }

    /**
     * 查询商品价格历史
     */
    @GetMapping("/product/{productId}/history")
    @Operation(summary = "查询商品价格历史", description = "获取商品的历史价格记录")
    public ApiResponse<List<ProductPriceMonitor>> getPriceHistory(
            @Parameter(description = "商品 ID") @PathVariable Long productId) {
        return productPriceMonitorService.getProductPriceHistory(productId);
    }

    /**
     * 统计价格监控数据
     */
    @GetMapping("/statistics")
    @Operation(summary = "统计价格监控数据", description = "统计商品价格监控数据")
    public ApiResponse<Map<String, Object>> getStatistics() {
        return productPriceMonitorService.getPriceMonitorStatistics();
    }

    /**
     * 设置价格预警阈值
     */
    @PutMapping("/{id}/set-threshold")
    @Operation(summary = "设置价格预警阈值", description = "设置商品价格预警的上下限")
    public ApiResponse<String> setThreshold(
            @Parameter(description = "监控 ID") @PathVariable Long id,
            @Parameter(description = "价格上限") @RequestParam Double maxPrice,
            @Parameter(description = "价格下限") @RequestParam Double minPrice) {
        return productPriceMonitorService.setPriceThreshold(id, maxPrice, minPrice);
    }
}
