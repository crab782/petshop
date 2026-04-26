package com.petshop.controller.erp;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.sales.SalesRanking;
import com.petshop.service.erp.sales.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 销售管理 Controller
 */
@RestController
@RequestMapping("/api/merchant/erp/sales")
@PreAuthorize("hasRole('MERCHANT')")
public class SalesController {

    @Autowired
    private SalesStatisticsService salesStatisticsService;

    @Autowired
    private SalesAnalysisService salesAnalysisService;

    @Autowired
    private SalesRankingService salesRankingService;

    // ==================== 销售统计 ====================

    /**
     * 查询销售统计数据
     */
    @GetMapping("/statistics")
    public ApiResponse<Map<String, Object>> getSalesStatistics(
            @RequestParam Integer merchantId,
            @RequestParam(required = false) LocalDateTime startDate,
            @RequestParam(required = false) LocalDateTime endDate,
            @RequestParam(required = false, defaultValue = "month") String type) {
        return salesStatisticsService.getSalesStatistics(merchantId, startDate, endDate, type);
    }

    /**
     * 查询日销售统计
     */
    @GetMapping("/statistics/daily")
    public ApiResponse<Map<String, Object>> getDailySales(
            @RequestParam Integer merchantId,
            @RequestParam(required = false) LocalDateTime date) {
        if (date == null) {
            date = LocalDateTime.now();
        }
        return salesStatisticsService.getDailySales(merchantId, date);
    }

    /**
     * 查询月销售统计
     */
    @GetMapping("/statistics/monthly")
    public ApiResponse<Map<String, Object>> getMonthlySales(
            @RequestParam Integer merchantId,
            @RequestParam(required = false) String month) {
        if (month == null) {
            month = LocalDateTime.now().getYear() + "-" + 
                    String.format("%02d", LocalDateTime.now().getMonthValue());
        }
        return salesStatisticsService.getMonthlySales(merchantId, month);
    }

    /**
     * 查询年销售统计
     */
    @GetMapping("/statistics/yearly")
    public ApiResponse<Map<String, Object>> getYearlySales(
            @RequestParam Integer merchantId,
            @RequestParam(required = false) Integer year) {
        if (year == null) {
            year = LocalDateTime.now().getYear();
        }
        return salesStatisticsService.getYearlySales(merchantId, year);
    }

    /**
     * 同比环比分析
     */
    @GetMapping("/comparison")
    public ApiResponse<Map<String, Object>> getSalesComparison(
            @RequestParam Integer merchantId,
            @RequestParam(required = false) LocalDateTime startDate,
            @RequestParam(required = false) LocalDateTime endDate) {
        return salesStatisticsService.getSalesComparison(merchantId, startDate, endDate);
    }

    /**
     * 客单价分析
     */
    @GetMapping("/average-order-value")
    public ApiResponse<Map<String, Object>> getAverageOrderValue(
            @RequestParam Integer merchantId,
            @RequestParam(required = false) LocalDateTime startDate,
            @RequestParam(required = false) LocalDateTime endDate) {
        return salesStatisticsService.getAverageOrderValue(merchantId, startDate, endDate);
    }

    /**
     * 客户价值分层
     */
    @GetMapping("/customer-segmentation")
    public ApiResponse<Map<String, Object>> getCustomerValueSegmentation(
            @RequestParam Integer merchantId) {
        return salesStatisticsService.getCustomerValueSegmentation(merchantId);
    }

    // ==================== 销售分析 ====================

    /**
     * 销售趋势分析
     */
    @GetMapping("/analysis/trend")
    public ApiResponse<Map<String, Object>> getSalesTrendAnalysis(
            @RequestParam Integer merchantId,
            @RequestParam(required = false) LocalDateTime startDate,
            @RequestParam(required = false) LocalDateTime endDate,
            @RequestParam(required = false, defaultValue = "day") String dimension) {
        return salesAnalysisService.getSalesTrendAnalysis(merchantId, startDate, endDate, dimension);
    }

    /**
     * 品类销售分析
     */
    @GetMapping("/analysis/category")
    public ApiResponse<Map<String, Object>> getCategorySalesAnalysis(
            @RequestParam Integer merchantId,
            @RequestParam(required = false) LocalDateTime startDate,
            @RequestParam(required = false) LocalDateTime endDate) {
        return salesAnalysisService.getCategorySalesAnalysis(merchantId, startDate, endDate);
    }

    /**
     * 渠道销售分析
     */
    @GetMapping("/analysis/channel")
    public ApiResponse<Map<String, Object>> getChannelSalesAnalysis(
            @RequestParam Integer merchantId,
            @RequestParam(required = false) LocalDateTime startDate,
            @RequestParam(required = false) LocalDateTime endDate) {
        return salesAnalysisService.getChannelSalesAnalysis(merchantId, startDate, endDate);
    }

    // ==================== 销量排行 ====================

    /**
     * 商品销量排行
     */
    @GetMapping("/ranking/product")
    public ApiResponse<List<SalesRanking>> getProductSalesRanking(
            @RequestParam Integer merchantId,
            @RequestParam(required = false) LocalDateTime startDate,
            @RequestParam(required = false) LocalDateTime endDate,
            @RequestParam(required = false, defaultValue = "10") Integer limit) {
        return salesRankingService.getProductSalesRanking(merchantId, startDate, endDate, limit);
    }

    /**
     * 品类销量排行
     */
    @GetMapping("/ranking/category")
    public ApiResponse<List<SalesRanking>> getCategorySalesRanking(
            @RequestParam Integer merchantId,
            @RequestParam(required = false) LocalDateTime startDate,
            @RequestParam(required = false) LocalDateTime endDate,
            @RequestParam(required = false, defaultValue = "10") Integer limit) {
        return salesRankingService.getCategorySalesRanking(merchantId, startDate, endDate, limit);
    }

    /**
     * 销售金额排行
     */
    @GetMapping("/ranking/revenue")
    public ApiResponse<List<SalesRanking>> getRevenueRanking(
            @RequestParam Integer merchantId,
            @RequestParam(required = false) LocalDateTime startDate,
            @RequestParam(required = false) LocalDateTime endDate,
            @RequestParam(required = false, defaultValue = "10") Integer limit) {
        return salesRankingService.getRevenueRanking(merchantId, startDate, endDate, limit);
    }
}
