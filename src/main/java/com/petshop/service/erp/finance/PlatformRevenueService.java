package com.petshop.service.erp.finance;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.finance.FinanceRevenue;
import com.baomidou.mybatisplus.extension.service.IService;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * 平台营收管理 Service 接口
 */
public interface PlatformRevenueService extends IService<FinanceRevenue> {

    /**
     * 分页查询平台营收记录
     *
     * @param startDate  开始日期
     * @param endDate    结束日期
     * @param revenueType 营收类型
     * @param pageNum    页码
     * @param pageSize   每页大小
     * @return 平台营收记录分页数据
     */
    ApiResponse<Map<String, Object>> getPlatformRevenuePage(LocalDate startDate, LocalDate endDate, Integer revenueType, Integer pageNum, Integer pageSize);

    /**
     * 查询平台营收详情
     *
     * @param id 营收记录 ID
     * @return 平台营收详情
     */
    ApiResponse<FinanceRevenue> getPlatformRevenueDetail(Long id);

    /**
     * 创建平台营收记录
     *
     * @param financeRevenue 平台营收信息
     * @return 创建的平台营收记录
     */
    ApiResponse<FinanceRevenue> createPlatformRevenue(FinanceRevenue financeRevenue);

    /**
     * 统计总收入
     *
     * @param startDate 开始日期
     * @param endDate   结束日期
     * @return 总收入
     */
    ApiResponse<Double> getTotalRevenue(LocalDate startDate, LocalDate endDate);

    /**
     * 统计各类型收入
     *
     * @param startDate 开始日期
     * @param endDate   结束日期
     * @return 各类型收入统计
     */
    ApiResponse<Map<String, Double>> getRevenueByType(LocalDate startDate, LocalDate endDate);

    /**
     * 统计每日收入
     *
     * @param startDate 开始日期
     * @param endDate   结束日期
     * @return 每日收入列表
     */
    ApiResponse<List<Map<String, Object>>> getDailyRevenue(LocalDate startDate, LocalDate endDate);

    /**
     * 统计每月收入
     *
     * @param year  年份
     * @return 每月收入列表
     */
    ApiResponse<List<Map<String, Object>>> getMonthlyRevenue(Integer year);

    /**
     * 查询营收趋势
     *
     * @param days  天数
     * @return 营收趋势
     */
    ApiResponse<List<Map<String, Object>>> getRevenueTrend(Integer days);

    /**
     * 统计平台抽成收入
     *
     * @param startDate 开始日期
     * @param endDate   结束日期
     * @return 抽成收入
     */
    ApiResponse<Double> getCommissionRevenue(LocalDate startDate, LocalDate endDate);
}
