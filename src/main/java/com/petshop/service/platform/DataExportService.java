package com.petshop.service.platform;

import com.petshop.dto.platform.DataExportRequest;
import com.petshop.dto.platform.DataExportResponse;

import java.time.LocalDate;

/**
 * 数据导出服务接口
 */
public interface DataExportService {

    /**
     * 导出数据
     *
     * @param request 导出请求
     * @return 导出响应
     */
    DataExportResponse exportData(DataExportRequest request);

    /**
     * 导出概览数据
     *
     * @param startDate 开始日期
     * @param endDate   结束日期
     * @param format    导出格式
     * @return 导出响应
     */
    DataExportResponse exportOverview(LocalDate startDate, LocalDate endDate, String format);

    /**
     * 导出营收数据
     *
     * @param startDate 开始日期
     * @param endDate   结束日期
     * @param format    导出格式
     * @return 导出响应
     */
    DataExportResponse exportRevenue(LocalDate startDate, LocalDate endDate, String format);

    /**
     * 导出订单数据
     *
     * @param startDate 开始日期
     * @param endDate   结束日期
     * @param format    导出格式
     * @return 导出响应
     */
    DataExportResponse exportOrders(LocalDate startDate, LocalDate endDate, String format);

    /**
     * 导出用户数据
     *
     * @param startDate 开始日期
     * @param endDate   结束日期
     * @param format    导出格式
     * @return 导出响应
     */
    DataExportResponse exportUsers(LocalDate startDate, LocalDate endDate, String format);

    /**
     * 导出店铺数据
     *
     * @param startDate 开始日期
     * @param endDate   结束日期
     * @param format    导出格式
     * @return 导出响应
     */
    DataExportResponse exportShops(LocalDate startDate, LocalDate endDate, String format);

    /**
     * 导出商品数据
     *
     * @param startDate 开始日期
     * @param endDate   结束日期
     * @param format    导出格式
     * @return 导出响应
     */
    DataExportResponse exportProducts(LocalDate startDate, LocalDate endDate, String format);

    /**
     * 导出评价数据
     *
     * @param startDate 开始日期
     * @param endDate   结束日期
     * @param format    导出格式
     * @return 导出响应
     */
    DataExportResponse exportReviews(LocalDate startDate, LocalDate endDate, String format);

    /**
     * 导出服务数据
     *
     * @param startDate 开始日期
     * @param endDate   结束日期
     * @param format    导出格式
     * @return 导出响应
     */
    DataExportResponse exportServices(LocalDate startDate, LocalDate endDate, String format);

    /**
     * 导出满意度调查数据
     *
     * @param startDate 开始日期
     * @param endDate   结束日期
     * @param format    导出格式
     * @return 导出响应
     */
    DataExportResponse exportSurveys(LocalDate startDate, LocalDate endDate, String format);

    /**
     * 导出预约数据
     *
     * @param startDate 开始日期
     * @param endDate   结束日期
     * @param format    导出格式
     * @return 导出响应
     */
    DataExportResponse exportAppointments(LocalDate startDate, LocalDate endDate, String format);

    /**
     * 导出商家数据（带详细统计）
     *
     * @param startDate 开始日期
     * @param endDate   结束日期
     * @param format    导出格式
     * @return 导出响应
     */
    DataExportResponse exportMerchantDetails(LocalDate startDate, LocalDate endDate, String format);
}
