package com.petshop.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.Appointment;
import com.petshop.entity.ProductOrder;
import com.petshop.entity.Review;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * 商家统计 Service 接口
 */
public interface MerchantStatsService {

    /**
     * 获取商家仪表盘统计数据
     *
     * @param merchantId 商家 ID
     * @return 统计数据
     */
    ApiResponse<Map<String, Object>> getDashboardStats(Integer merchantId);

    /**
     * 获取收入统计数据
     *
     * @param merchantId  商家 ID
     * @param startDate   开始日期
     * @param endDate     结束日期
     * @return 收入统计数据
     */
    ApiResponse<Map<String, Object>> getRevenueStats(Integer merchantId, LocalDate startDate, LocalDate endDate);

    /**
     * 获取预约统计数据
     *
     * @param merchantId  商家 ID
     * @param startDate   开始日期
     * @param endDate     结束日期
     * @return 预约统计数据
     */
    ApiResponse<Map<String, Object>> getAppointmentStats(Integer merchantId, LocalDate startDate, LocalDate endDate);

    /**
     * 获取商品统计数据
     *
     * @param merchantId  商家 ID
     * @param startDate   开始日期
     * @param endDate     结束日期
     * @return 商品统计数据
     */
    ApiResponse<Map<String, Object>> getProductStats(Integer merchantId, LocalDate startDate, LocalDate endDate);

    /**
     * 获取服务统计数据
     *
     * @param merchantId  商家 ID
     * @param startDate   开始日期
     * @param endDate     结束日期
     * @return 服务统计数据
     */
    ApiResponse<Map<String, Object>> getServiceStats(Integer merchantId, LocalDate startDate, LocalDate endDate);

    /**
     * 获取评价统计数据
     *
     * @param merchantId  商家 ID
     * @param startDate   开始日期
     * @param endDate     结束日期
     * @return 评价统计数据
     */
    ApiResponse<Map<String, Object>> getReviewStats(Integer merchantId, LocalDate startDate, LocalDate endDate);

    /**
     * 获取收入统计导出数据
     *
     * @param merchantId  商家 ID
     * @param startDate   开始日期
     * @param endDate     结束日期
     * @return 导出数据集
     */
    List<Map<String, Object>> getRevenueStatsForExport(Integer merchantId, LocalDate startDate, LocalDate endDate);

    /**
     * 获取预约统计导出数据
     *
     * @param merchantId  商家 ID
     * @param startDate   开始日期
     * @param endDate     结束日期
     * @return 导出数据集
     */
    List<Map<String, Object>> getAppointmentStatsForExport(Integer merchantId, LocalDate startDate, LocalDate endDate);

    /**
     * 获取商品统计导出数据
     *
     * @param merchantId  商家 ID
     * @param startDate   开始日期
     * @param endDate     结束日期
     * @return 导出数据集
     */
    List<Map<String, Object>> getProductStatsForExport(Integer merchantId, LocalDate startDate, LocalDate endDate);

    /**
     * 获取最近评价列表
     *
     * @param merchantId  商家 ID
     * @param limit       数量限制
     * @return 评价列表
     */
    ApiResponse<List<Review>> getRecentReviews(Integer merchantId, int limit);

    /**
     * 获取最近预约列表
     *
     * @param merchantId  商家 ID
     * @param limit       数量限制
     * @return 预约列表
     */
    ApiResponse<List<Appointment>> getRecentAppointments(Integer merchantId, int limit);

    /**
     * 获取最近订单列表
     *
     * @param merchantId  商家 ID
     * @param limit       数量限制
     * @return 订单列表
     */
    ApiResponse<List<ProductOrder>> getRecentOrders(Integer merchantId, int limit);

    /**
     * 获取商家月度统计
     *
     * @param merchantId  商家 ID
     * @param month       月份 (格式：yyyy-MM)
     * @return 月度统计数据
     */
    ApiResponse<Map<String, Object>> getMonthlyStats(Integer merchantId, String month);

    /**
     * 获取商家年度统计
     *
     * @param merchantId  商家 ID
     * @param year        年份
     * @return 年度统计数据
     */
    ApiResponse<Map<String, Object>> getYearlyStats(Integer merchantId, Integer year);

    /**
     * 获取商品销售排行
     *
     * @param merchantId  商家 ID
     * @param limit       返回数量
     * @param startDate   开始日期
     * @param endDate     结束日期
     * @return 商品销售排行
     */
    ApiResponse<List<Map<String, Object>>> getProductSalesRanking(Integer merchantId, int limit, LocalDate startDate, LocalDate endDate);

    /**
     * 获取服务预约排行
     *
     * @param merchantId  商家 ID
     * @param limit       返回数量
     * @param startDate   开始日期
     * @param endDate     结束日期
     * @return 服务预约排行
     */
    ApiResponse<List<Map<String, Object>>> getServiceBookingRanking(Integer merchantId, int limit, LocalDate startDate, LocalDate endDate);

    /**
     * 获取客户统计
     *
     * @param merchantId  商家 ID
     * @param startDate   开始日期
     * @param endDate     结束日期
     * @return 客户统计数据
     */
    ApiResponse<Map<String, Object>> getCustomerStats(Integer merchantId, LocalDate startDate, LocalDate endDate);

    /**
     * 获取订单趋势数据
     *
     * @param merchantId  商家 ID
     * @param startDate   开始日期
     * @param endDate     结束日期
     * @param groupBy     分组方式：day/week/month
     * @return 订单趋势数据
     */
    ApiResponse<List<Map<String, Object>>> getOrderTrend(Integer merchantId, LocalDate startDate, LocalDate endDate, String groupBy);

    /**
     * 获取收入趋势数据
     *
     * @param merchantId  商家 ID
     * @param startDate   开始日期
     * @param endDate     结束日期
     * @param groupBy     分组方式：day/week/month
     * @return 收入趋势数据
     */
    ApiResponse<List<Map<String, Object>>> getRevenueTrend(Integer merchantId, LocalDate startDate, LocalDate endDate, String groupBy);
}
