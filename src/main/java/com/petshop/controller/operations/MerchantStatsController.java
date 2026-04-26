package com.petshop.controller.operations;

import com.petshop.dto.ApiResponse;
import com.petshop.service.MerchantStatsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * 商家统计管理 Controller
 */
@RestController
@RequestMapping("/api/admin/operations/merchant-stats")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "商家统计管理", description = "商家经营数据统计、分析")
public class MerchantStatsController {

    @Autowired
    private MerchantStatsService merchantStatsService;

    /**
     * 获取商家首页统计概览
     */
    @GetMapping("/dashboard")
    @Operation(summary = "获取商家首页统计概览", description = "获取商家的核心经营数据概览")
    public ApiResponse<Map<String, Object>> getDashboard(
            @Parameter(description = "商家 ID") @RequestParam Integer merchantId) {
        return ApiResponse.success(merchantStatsService.getDashboardStats(merchantId));
    }

    /**
     * 获取营收统计
     */
    @GetMapping("/revenue")
    @Operation(summary = "获取营收统计", description = "获取指定时间范围内的营收统计数据")
    public ApiResponse<Map<String, Object>> getRevenueStats(
            @Parameter(description = "商家 ID") @RequestParam Integer merchantId,
            @Parameter(description = "开始日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "结束日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        return ApiResponse.success(merchantStatsService.getRevenueStats(merchantId, startDate, endDate));
    }

    /**
     * 获取预约统计
     */
    @GetMapping("/appointments")
    @Operation(summary = "获取预约统计", description = "获取指定时间范围内的预约统计数据")
    public ApiResponse<Map<String, Object>> getAppointmentStats(
            @Parameter(description = "商家 ID") @RequestParam Integer merchantId,
            @Parameter(description = "开始日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "结束日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        return ApiResponse.success(merchantStatsService.getAppointmentStats(merchantId, startDate, endDate));
    }

    /**
     * 获取营收统计（导出用）
     */
    @GetMapping("/revenue/export")
    @Operation(summary = "获取营收统计（导出用）", description = "获取营收统计数据用于导出 Excel")
    public ApiResponse<List<Map<String, Object>>> getRevenueStatsForExport(
            @Parameter(description = "商家 ID") @RequestParam Integer merchantId,
            @Parameter(description = "开始日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "结束日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        return ApiResponse.success(merchantStatsService.getRevenueStatsForExport(merchantId, startDate, endDate));
    }

    /**
     * 获取预约统计（导出用）
     */
    @GetMapping("/appointments/export")
    @Operation(summary = "获取预约统计（导出用）", description = "获取预约统计数据用于导出 Excel")
    public ApiResponse<List<Map<String, Object>>> getAppointmentStatsForExport(
            @Parameter(description = "商家 ID") @RequestParam Integer merchantId,
            @Parameter(description = "开始日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "结束日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        return ApiResponse.success(merchantStatsService.getAppointmentStatsForExport(merchantId, startDate, endDate));
    }

    /**
     * 获取最近评价
     */
    @GetMapping("/reviews/recent")
    @Operation(summary = "获取最近评价", description = "获取商家最近的评价记录")
    public ApiResponse<Object> getRecentReviews(
            @Parameter(description = "商家 ID") @RequestParam Integer merchantId,
            @Parameter(description = "数量限制") @RequestParam(defaultValue = "10") int limit) {
        return ApiResponse.success(merchantStatsService.getRecentReviews(merchantId, limit));
    }

    /**
     * 获取最近预约
     */
    @GetMapping("/appointments/recent")
    @Operation(summary = "获取最近预约", description = "获取商家最近的预约记录")
    public ApiResponse<Object> getRecentAppointments(
            @Parameter(description = "商家 ID") @RequestParam Integer merchantId,
            @Parameter(description = "数量限制") @RequestParam(defaultValue = "10") int limit) {
        return ApiResponse.success(merchantStatsService.getRecentAppointments(merchantId, limit));
    }

    /**
     * 获取最近订单
     */
    @GetMapping("/orders/recent")
    @Operation(summary = "获取最近订单", description = "获取商家最近的商品订单记录")
    public ApiResponse<Object> getRecentOrders(
            @Parameter(description = "商家 ID") @RequestParam Integer merchantId,
            @Parameter(description = "数量限制") @RequestParam(defaultValue = "10") int limit) {
        return ApiResponse.success(merchantStatsService.getRecentOrders(merchantId, limit));
    }

    /**
     * 获取商品统计
     */
    @GetMapping("/products")
    @Operation(summary = "获取商品统计", description = "获取指定时间范围内的商品统计数据")
    public ApiResponse<Map<String, Object>> getProductStats(
            @Parameter(description = "商家 ID") @RequestParam Integer merchantId,
            @Parameter(description = "开始日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "结束日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        return ApiResponse.success(merchantStatsService.getProductStats(merchantId, startDate, endDate));
    }

    /**
     * 获取服务统计
     */
    @GetMapping("/services")
    @Operation(summary = "获取服务统计", description = "获取指定时间范围内的服务统计数据")
    public ApiResponse<Map<String, Object>> getServiceStats(
            @Parameter(description = "商家 ID") @RequestParam Integer merchantId,
            @Parameter(description = "开始日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "结束日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        return ApiResponse.success(merchantStatsService.getServiceStats(merchantId, startDate, endDate));
    }

    /**
     * 获取评价统计
     */
    @GetMapping("/reviews")
    @Operation(summary = "获取评价统计", description = "获取指定时间范围内的评价统计数据")
    public ApiResponse<Map<String, Object>> getReviewStats(
            @Parameter(description = "商家 ID") @RequestParam Integer merchantId,
            @Parameter(description = "开始日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "结束日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        return ApiResponse.success(merchantStatsService.getReviewStats(merchantId, startDate, endDate));
    }

    /**
     * 获取商品统计（导出用）
     */
    @GetMapping("/products/export")
    @Operation(summary = "获取商品统计（导出用）", description = "获取商品统计数据用于导出 Excel")
    public ApiResponse<List<Map<String, Object>>> getProductStatsForExport(
            @Parameter(description = "商家 ID") @RequestParam Integer merchantId,
            @Parameter(description = "开始日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "结束日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        return ApiResponse.success(merchantStatsService.getProductStatsForExport(merchantId, startDate, endDate));
    }

    /**
     * 获取月度统计
     */
    @GetMapping("/monthly")
    @Operation(summary = "获取月度统计", description = "获取商家指定月份的统计数据")
    public ApiResponse<Map<String, Object>> getMonthlyStats(
            @Parameter(description = "商家 ID") @RequestParam Integer merchantId,
            @Parameter(description = "月份") @RequestParam String month) {
        return ApiResponse.success(merchantStatsService.getMonthlyStats(merchantId, month));
    }

    /**
     * 获取年度统计
     */
    @GetMapping("/yearly")
    @Operation(summary = "获取年度统计", description = "获取商家指定年度的统计数据")
    public ApiResponse<Map<String, Object>> getYearlyStats(
            @Parameter(description = "商家 ID") @RequestParam Integer merchantId,
            @Parameter(description = "年份") @RequestParam Integer year) {
        return ApiResponse.success(merchantStatsService.getYearlyStats(merchantId, year));
    }

    /**
     * 获取商品销售排行
     */
    @GetMapping("/products/ranking")
    @Operation(summary = "获取商品销售排行", description = "获取指定时间范围内的商品销售排行榜")
    public ApiResponse<List<Map<String, Object>>> getProductSalesRanking(
            @Parameter(description = "商家 ID") @RequestParam Integer merchantId,
            @Parameter(description = "返回数量") @RequestParam(defaultValue = "10") int limit,
            @Parameter(description = "开始日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "结束日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        return ApiResponse.success(merchantStatsService.getProductSalesRanking(merchantId, limit, startDate, endDate));
    }

    /**
     * 获取服务预约排行
     */
    @GetMapping("/services/ranking")
    @Operation(summary = "获取服务预约排行", description = "获取指定时间范围内的服务预约排行榜")
    public ApiResponse<List<Map<String, Object>>> getServiceBookingRanking(
            @Parameter(description = "商家 ID") @RequestParam Integer merchantId,
            @Parameter(description = "返回数量") @RequestParam(defaultValue = "10") int limit,
            @Parameter(description = "开始日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "结束日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        return ApiResponse.success(merchantStatsService.getServiceBookingRanking(merchantId, limit, startDate, endDate));
    }

    /**
     * 获取客户统计
     */
    @GetMapping("/customers")
    @Operation(summary = "获取客户统计", description = "获取指定时间范围内的客户统计数据")
    public ApiResponse<Map<String, Object>> getCustomerStats(
            @Parameter(description = "商家 ID") @RequestParam Integer merchantId,
            @Parameter(description = "开始日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "结束日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        return ApiResponse.success(merchantStatsService.getCustomerStats(merchantId, startDate, endDate));
    }

    /**
     * 获取订单趋势
     */
    @GetMapping("/orders/trend")
    @Operation(summary = "获取订单趋势", description = "获取订单数量趋势数据")
    public ApiResponse<List<Map<String, Object>>> getOrderTrend(
            @Parameter(description = "商家 ID") @RequestParam Integer merchantId,
            @Parameter(description = "开始日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "结束日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate,
            @Parameter(description = "分组方式：day/week/month") @RequestParam(defaultValue = "day") String groupBy) {
        return ApiResponse.success(merchantStatsService.getOrderTrend(merchantId, startDate, endDate, groupBy));
    }

    /**
     * 获取收入趋势
     */
    @GetMapping("/revenue/trend")
    @Operation(summary = "获取收入趋势", description = "获取收入趋势数据")
    public ApiResponse<List<Map<String, Object>>> getRevenueTrend(
            @Parameter(description = "商家 ID") @RequestParam Integer merchantId,
            @Parameter(description = "开始日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "结束日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate,
            @Parameter(description = "分组方式：day/week/month") @RequestParam(defaultValue = "day") String groupBy) {
        return ApiResponse.success(merchantStatsService.getRevenueTrend(merchantId, startDate, endDate, groupBy));
    }
}
