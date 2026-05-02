package com.petshop.controller.risk;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.response.ApiResponse;
import com.petshop.dto.risk.PriceMonitorDTO;
import com.petshop.dto.risk.PriceMonitorRequest;
import com.petshop.entity.risk.RiskPriceMonitor;
import com.petshop.service.risk.PriceMonitorService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * 价格监控 API 控制器
 * 提供价格异常检测、监控记录管理、自动拦截等功能
 *
 * @author PetShop
 * @since 2026-04-26
 */
@Tag(name = "价格监控管理", description = "价格异常检测、监控记录管理、自动拦截")
@RestController
@RequestMapping("/api/risk/price-monitor")
@RequiredArgsConstructor
public class PriceMonitorController {

    private final PriceMonitorService priceMonitorService;

    /**
     * 根据 ID 查询价格监控记录
     */
    @Operation(summary = "查询监控记录详情", description = "根据 ID 获取价格监控记录详细信息")
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<PriceMonitorDTO> getById(
            @Parameter(description = "监控记录 ID") @PathVariable Long id) {
        RiskPriceMonitor monitor = priceMonitorService.getById(id);
        if (monitor == null) {
            return ApiResponse.error("监控记录不存在");
        }
        return ApiResponse.success(convertToDTO(monitor));
    }

    /**
     * 分页查询价格监控记录
     */
    @Operation(summary = "分页查询监控记录", description = "分页获取价格监控记录列表，支持多维度筛选")
    @GetMapping("/page")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Page<PriceMonitorDTO>> getPage(
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") Integer pageNum,
            @Parameter(description = "每页数量") @RequestParam(defaultValue = "10") Integer pageSize,
            @Parameter(description = "商品 ID") @RequestParam(required = false) Integer productId,
            @Parameter(description = "商家 ID") @RequestParam(required = false) Integer merchantId,
            @Parameter(description = "异常类型") @RequestParam(required = false) String abnormalType,
            @Parameter(description = "异常级别") @RequestParam(required = false) String abnormalLevel,
            @Parameter(description = "状态") @RequestParam(required = false) String status,
            @Parameter(description = "是否自动拦截") @RequestParam(required = false) Boolean autoBlocked,
            @Parameter(description = "开始时间") @RequestParam(required = false) java.time.LocalDateTime startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) java.time.LocalDateTime endTime,
            @Parameter(description = "关键字") @RequestParam(required = false) String keyword) {
        
        PriceMonitorRequest request = PriceMonitorRequest.builder()
                .pageNum(pageNum)
                .pageSize(pageSize)
                .productId(productId)
                .merchantId(merchantId)
                .abnormalType(abnormalType)
                .abnormalLevel(abnormalLevel)
                .status(status)
                .autoBlocked(autoBlocked)
                .startTime(startTime)
                .endTime(endTime)
                .keyword(keyword)
                .build();
        
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<RiskPriceMonitor> page = priceMonitorService.getPage(request);
        java.util.List<PriceMonitorDTO> dtoList = page.getRecords().stream()
                .map(this::convertToDTO)
                .collect(java.util.stream.Collectors.toList());
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<PriceMonitorDTO> dtoPage = 
                new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(page.getCurrent(), page.getSize(), page.getTotal());
        dtoPage.setRecords(dtoList);
        
        return ApiResponse.success(dtoPage);
    }

    /**
     * 根据商品 ID 查询监控记录
     */
    @Operation(summary = "按商品查询", description = "根据商品 ID 获取监控记录列表")
    @GetMapping("/product/{productId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<PriceMonitorDTO>> getByProductId(
            @Parameter(description = "商品 ID") @PathVariable Integer productId) {
        List<RiskPriceMonitor> monitors = priceMonitorService.getByProductId(productId);
        List<PriceMonitorDTO> dtos = monitors.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
    }

    /**
     * 根据商家 ID 查询监控记录
     */
    @Operation(summary = "按商家查询", description = "根据商家 ID 获取监控记录列表")
    @GetMapping("/merchant/{merchantId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<PriceMonitorDTO>> getByMerchantId(
            @Parameter(description = "商家 ID") @PathVariable Integer merchantId) {
        List<RiskPriceMonitor> monitors = priceMonitorService.getByMerchantId(merchantId);
        List<PriceMonitorDTO> dtos = monitors.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
    }

    /**
     * 查询待处理的监控记录
     */
    @Operation(summary = "待处理记录", description = "获取所有待处理的价格监控记录")
    @GetMapping("/pending")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<PriceMonitorDTO>> getPendingRecords() {
        List<RiskPriceMonitor> monitors = priceMonitorService.getPendingRecords();
        List<PriceMonitorDTO> dtos = monitors.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
    }

    /**
     * 查询自动拦截的记录
     */
    @Operation(summary = "自动拦截记录", description = "获取所有自动拦截的价格监控记录")
    @GetMapping("/auto-blocked")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<PriceMonitorDTO>> getAutoBlockedRecords() {
        List<RiskPriceMonitor> monitors = priceMonitorService.getAutoBlockedRecords();
        List<PriceMonitorDTO> dtos = monitors.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
    }

    /**
     * 查询危急级别的记录
     */
    @Operation(summary = "危急级别记录", description = "获取所有危急级别的价格监控记录")
    @GetMapping("/critical")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<PriceMonitorDTO>> getCriticalRecords() {
        List<RiskPriceMonitor> monitors = priceMonitorService.getCriticalRecords();
        List<PriceMonitorDTO> dtos = monitors.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
    }

    /**
     * 处理监控记录
     */
    @Operation(summary = "处理监控记录", description = "处理价格监控记录（批准/调整/移除/忽略）")
    @PutMapping("/{id}/handle")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> handleRecord(
            @Parameter(description = "监控记录 ID") @PathVariable Long id,
            @Validated @RequestBody PriceMonitorRequest.HandleRequest request) {
        request.setId(id);
        priceMonitorService.handleRecord(request);
        return ApiResponse.success();
    }

    /**
     * 批量操作监控记录
     */
    @Operation(summary = "批量操作", description = "批量处理价格监控记录")
    @PostMapping("/batch-operation")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> batchOperation(
            @Validated @RequestBody PriceMonitorRequest.BatchOperationRequest request) {
        priceMonitorService.batchOperation(request);
        return ApiResponse.success();
    }

    /**
     * 检测商品价格
     */
    @Operation(summary = "检测商品价格", description = "检测商品价格是否异常，自动创建监控记录")
    @PostMapping("/detect")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Map<String, Object>> detectPrice(
            @Parameter(description = "商品 ID", required = true) @RequestParam Integer productId,
            @Parameter(description = "商家 ID", required = true) @RequestParam Integer merchantId,
            @Parameter(description = "商品名称", required = true) @RequestParam String productName,
            @Parameter(description = "价格", required = true) @RequestParam BigDecimal price,
            @Parameter(description = "商品类型", required = true) @RequestParam String productType) {
        
        Map<String, Object> result = priceMonitorService.detectPrice(
                productId, merchantId, productName, price, productType);
        return ApiResponse.success(result);
    }

    /**
     * 检测异常低价
     */
    @Operation(summary = "检测异常低价", description = "检测价格是否低于基准价一定比例")
    @PostMapping("/check-too-low")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Map<String, Boolean>> checkTooLowPrice(
            @Parameter(description = "当前价格", required = true) @RequestParam BigDecimal price,
            @Parameter(description = "基准价格", required = true) @RequestParam BigDecimal baselinePrice,
            @Parameter(description = "阈值（百分比）", example = "50") @RequestParam(defaultValue = "50") BigDecimal threshold) {
        
        boolean isTooLow = priceMonitorService.isTooLowPrice(price, baselinePrice, threshold);
        Map<String, Boolean> result = Map.of("isTooLow", isTooLow);
        return ApiResponse.success(result);
    }

    /**
     * 检测异常高价
     */
    @Operation(summary = "检测异常高价", description = "检测价格是否高于基准价一定比例")
    @PostMapping("/check-too-high")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Map<String, Boolean>> checkTooHighPrice(
            @Parameter(description = "当前价格", required = true) @RequestParam BigDecimal price,
            @Parameter(description = "基准价格", required = true) @RequestParam BigDecimal baselinePrice,
            @Parameter(description = "阈值（百分比）", example = "200") @RequestParam(defaultValue = "200") BigDecimal threshold) {
        
        boolean isTooHigh = priceMonitorService.isTooHighPrice(price, baselinePrice, threshold);
        Map<String, Boolean> result = Map.of("isTooHigh", isTooHigh);
        return ApiResponse.success(result);
    }

    /**
     * 检测 1 元秒杀
     */
    @Operation(summary = "检测 1 元秒杀", description = "检测是否为 1 元活体秒杀")
    @PostMapping("/check-flash-sale")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Map<String, Boolean>> checkFlashSale(
            @Parameter(description = "价格", required = true) @RequestParam BigDecimal price,
            @Parameter(description = "商品类型", required = true) @RequestParam String productType) {
        
        boolean isFlashSale = priceMonitorService.isFlashSale(price, productType);
        Map<String, Boolean> result = Map.of("isFlashSale", isFlashSale);
        return ApiResponse.success(result);
    }

    /**
     * 统计各异常级别的数量
     */
    @Operation(summary = "按异常级别统计", description = "统计各异常级别的监控记录数量")
    @GetMapping("/stats/abnormal-level")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<Map<String, Object>>> countByAbnormalLevel() {
        return ApiResponse.success(priceMonitorService.countByAbnormalLevel());
    }

    /**
     * 统计各异常类型的数量
     */
    @Operation(summary = "按异常类型统计", description = "统计各异常类型的监控记录数量")
    @GetMapping("/stats/abnormal-type")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<Map<String, Object>>> countByAbnormalType() {
        return ApiResponse.success(priceMonitorService.countByAbnormalType());
    }

    /**
     * 统计各状态的数量
     */
    @Operation(summary = "按状态统计", description = "统计各状态的监控记录数量")
    @GetMapping("/stats/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<Map<String, Object>>> countByStatus() {
        return ApiResponse.success(priceMonitorService.countByStatus());
    }

    /**
     * 按商家统计异常数量
     */
    @Operation(summary = "按商家统计", description = "统计各商家的异常价格数量")
    @GetMapping("/stats/merchant")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<Map<String, Object>>> countByMerchant(
            @Parameter(description = "天数", example = "7") @RequestParam(defaultValue = "7") Integer days) {
        return ApiResponse.success(priceMonitorService.countByMerchant(days));
    }

    /**
     * 查询价格偏差率最高的记录
     */
    @Operation(summary = "价格偏差 TOP 榜", description = "查询价格偏差率最高的监控记录")
    @GetMapping("/top-deviation")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<PriceMonitorDTO>> getTopDeviationRecords(
            @Parameter(description = "限制数量", example = "20") @RequestParam(defaultValue = "20") Integer limit) {
        List<RiskPriceMonitor> monitors = priceMonitorService.getTopDeviationRecords(limit);
        List<PriceMonitorDTO> dtos = monitors.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
    }

    /**
     * 查询 1 元秒杀记录
     */
    @Operation(summary = "1 元秒杀记录", description = "查询所有 1 元秒杀的监控记录")
    @GetMapping("/flash-sale")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<PriceMonitorDTO>> getFlashSaleRecords() {
        List<RiskPriceMonitor> monitors = priceMonitorService.getFlashSaleRecords();
        List<PriceMonitorDTO> dtos = monitors.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
    }

    /**
     * 查询价格欺诈记录
     */
    @Operation(summary = "价格欺诈记录", description = "查询所有价格欺诈的监控记录")
    @GetMapping("/price-fraud")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<PriceMonitorDTO>> getPriceFraudRecords() {
        List<RiskPriceMonitor> monitors = priceMonitorService.getPriceFraudRecords();
        List<PriceMonitorDTO> dtos = monitors.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
    }

    /**
     * 统计今日新增监控记录
     */
    @Operation(summary = "今日新增统计", description = "统计今日新增的价格监控记录数量")
    @GetMapping("/stats/today/records")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Long> countTodayRecords() {
        return ApiResponse.success(priceMonitorService.countTodayRecords());
    }

    /**
     * 统计今日自动拦截数量
     */
    @Operation(summary = "今日拦截统计", description = "统计今日自动拦截的价格监控记录数量")
    @GetMapping("/stats/today/blocked")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Long> countTodayBlocked() {
        return ApiResponse.success(priceMonitorService.countTodayBlocked());
    }

    /**
     * 计算价格偏差率
     */
    @Operation(summary = "计算价格偏差率", description = "计算当前价格相对基准价格的偏差率")
    @GetMapping("/calculate-deviation")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<BigDecimal> calculatePriceDeviation(
            @Parameter(description = "当前价格", required = true) @RequestParam BigDecimal currentPrice,
            @Parameter(description = "基准价格", required = true) @RequestParam BigDecimal baselinePrice) {
        
        BigDecimal deviation = priceMonitorService.calculatePriceDeviation(currentPrice, baselinePrice);
        return ApiResponse.success(deviation);
    }

    /**
     * 转换为 DTO
     */
    private PriceMonitorDTO convertToDTO(RiskPriceMonitor entity) {
        if (entity == null) {
            return null;
        }
        return PriceMonitorDTO.builder()
                .id(entity.getId())
                .productId(entity.getProductId())
                .merchantId(entity.getMerchantId())
                .productName(entity.getProductName())
                .currentPrice(entity.getCurrentPrice())
                .baselinePrice(entity.getBaselinePrice())
                .priceDeviation(entity.getPriceDeviation())
                .abnormalType(entity.getAbnormalType())
                .abnormalLevel(entity.getAbnormalLevel())
                .triggerRule(entity.getTriggerRule())
                .autoBlocked(entity.getAutoBlocked())
                .blockReason(entity.getBlockReason())
                .handlerId(entity.getHandlerId())
                .handleOpinion(entity.getHandleOpinion())
                .handleResult(entity.getHandleResult())
                .handledAt(entity.getHandledAt())
                .status(entity.getStatus())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }
}
