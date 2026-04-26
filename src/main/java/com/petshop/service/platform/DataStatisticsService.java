package com.petshop.service.platform;

import com.petshop.dto.platform.*;

import java.time.LocalDate;
import java.util.concurrent.CompletableFuture;

/**
 * 数据统计服务接口
 */
public interface DataStatisticsService {

    /**
     * 获取概览数据
     *
     * @return 概览数据 DTO
     */
    DataOverviewDTO getOverview();

    /**
     * 获取营收统计
     *
     * @param startDate 开始日期
     * @param endDate   结束日期
     * @return 营收统计 DTO
     */
    RevenueStatsDTO getRevenueStats(LocalDate startDate, LocalDate endDate);

    /**
     * 获取订单统计
     *
     * @param startDate 开始日期
     * @param endDate   结束日期
     * @return 订单统计 DTO
     */
    OrderStatsDTO getOrderStats(LocalDate startDate, LocalDate endDate);

    /**
     * 获取用户统计
     *
     * @param startDate 开始日期
     * @param endDate   结束日期
     * @return 用户统计 DTO
     */
    UserStatsDTO getUserStats(LocalDate startDate, LocalDate endDate);

    /**
     * 获取店铺统计
     *
     * @param startDate 开始日期
     * @param endDate   结束日期
     * @return 店铺统计 DTO
     */
    ShopStatsDTO getShopStats(LocalDate startDate, LocalDate endDate);

    /**
     * 获取商品统计
     *
     * @param startDate 开始日期
     * @param endDate   结束日期
     * @return 商品统计 DTO
     */
    ProductStatsDTO getProductStats(LocalDate startDate, LocalDate endDate);

    /**
     * 异步获取概览数据（使用 CompletableFuture）
     *
     * @return 概览数据 DTO 的 CompletableFuture
     */
    CompletableFuture<DataOverviewDTO> getOverviewAsync();

    /**
     * 异步获取营收统计
     *
     * @param startDate 开始日期
     * @param endDate   结束日期
     * @return 营收统计 DTO 的 CompletableFuture
     */
    CompletableFuture<RevenueStatsDTO> getRevenueStatsAsync(LocalDate startDate, LocalDate endDate);

    /**
     * 异步获取订单统计
     *
     * @param startDate 开始日期
     * @param endDate   结束日期
     * @return 订单统计 DTO 的 CompletableFuture
     */
    CompletableFuture<OrderStatsDTO> getOrderStatsAsync(LocalDate startDate, LocalDate endDate);

    /**
     * 清除缓存
     */
    void clearCache();
}
