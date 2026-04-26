package com.petshop.controller.erp;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.PlatformRevenue;
import com.petshop.service.erp.finance.PlatformRevenueService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * 平台营收管理 Controller
 */
@RestController
@RequestMapping("/api/admin/erp/platform-revenue")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "平台营收管理", description = "平台收入统计、佣金管理")
public class PlatformRevenueController {

    @Autowired
    private PlatformRevenueService platformRevenueService;

    /**
     * 分页查询平台营收列表
     */
    @GetMapping("/list")
    @Operation(summary = "分页查询平台营收列表", description = "支持按日期范围、营收类型筛选")
    public ApiResponse<Map<String, Object>> getList(
            @Parameter(description = "开始日期") @RequestParam(required = false) LocalDate startDate,
            @Parameter(description = "结束日期") @RequestParam(required = false) LocalDate endDate,
            @Parameter(description = "营收类型：1-服务订单佣金，2-商品订单佣金，3-广告收入，4-会员收入，5-其他收入") @RequestParam(required = false) Integer revenueType,
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") Integer pageNum,
            @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") Integer pageSize) {
        return platformRevenueService.getPlatformRevenuePage(startDate, endDate, revenueType, pageNum, pageSize);
    }

    /**
     * 查询平台营收详情
     */
    @GetMapping("/{id}")
    @Operation(summary = "查询平台营收详情", description = "根据营收记录 ID 查询详细信息")
    public ApiResponse<PlatformRevenue> getDetail(
            @Parameter(description = "营收记录 ID") @PathVariable Long id) {
        return platformRevenueService.getPlatformRevenueDetail(id);
    }

    /**
     * 创建平台营收记录
     */
    @PostMapping("/create")
    @Operation(summary = "创建平台营收记录", description = "新增平台营收记录")
    public ApiResponse<PlatformRevenue> create(
            @Parameter(description = "平台营收信息") @RequestBody PlatformRevenue platformRevenue) {
        return platformRevenueService.createPlatformRevenue(platformRevenue);
    }

    /**
     * 统计总收入
     */
    @GetMapping("/statistics/total")
    @Operation(summary = "统计总收入", description = "统计指定日期范围内的总收入")
    public ApiResponse<Double> getTotalRevenue(
            @Parameter(description = "开始日期") @RequestParam(required = false) LocalDate startDate,
            @Parameter(description = "结束日期") @RequestParam(required = false) LocalDate endDate) {
        return platformRevenueService.getTotalRevenue(startDate, endDate);
    }

    /**
     * 统计各类型收入
     */
    @GetMapping("/statistics/by-type")
    @Operation(summary = "统计各类型收入", description = "统计指定日期范围内各类型的收入")
    public ApiResponse<Map<String, Double>> getRevenueByType(
            @Parameter(description = "开始日期") @RequestParam(required = false) LocalDate startDate,
            @Parameter(description = "结束日期") @RequestParam(required = false) LocalDate endDate) {
        return platformRevenueService.getRevenueByType(startDate, endDate);
    }

    /**
     * 统计每日收入
     */
    @GetMapping("/statistics/daily")
    @Operation(summary = "统计每日收入", description = "统计指定日期范围内的每日收入")
    public ApiResponse<List<Map<String, Object>>> getDailyRevenue(
            @Parameter(description = "开始日期") @RequestParam(required = false) LocalDate startDate,
            @Parameter(description = "结束日期") @RequestParam(required = false) LocalDate endDate) {
        return platformRevenueService.getDailyRevenue(startDate, endDate);
    }

    /**
     * 统计每月收入
     */
    @GetMapping("/statistics/monthly")
    @Operation(summary = "统计每月收入", description = "统计指定年份的每月收入")
    public ApiResponse<List<Map<String, Object>>> getMonthlyRevenue(
            @Parameter(description = "年份") @RequestParam Integer year) {
        return platformRevenueService.getMonthlyRevenue(year);
    }

    /**
     * 查询营收趋势
     */
    @GetMapping("/statistics/trend")
    @Operation(summary = "查询营收趋势", description = "查询最近 N 天的营收趋势")
    public ApiResponse<List<Map<String, Object>>> getRevenueTrend(
            @Parameter(description = "天数") @RequestParam(defaultValue = "30") Integer days) {
        return platformRevenueService.getRevenueTrend(days);
    }

    /**
     * 统计平台抽成收入
     */
    @GetMapping("/statistics/commission")
    @Operation(summary = "统计平台抽成收入", description = "统计指定日期范围内的平台抽成收入")
    public ApiResponse<Double> getCommissionRevenue(
            @Parameter(description = "开始日期") @RequestParam(required = false) LocalDate startDate,
            @Parameter(description = "结束日期") @RequestParam(required = false) LocalDate endDate) {
        return platformRevenueService.getCommissionRevenue(startDate, endDate);
    }
}
