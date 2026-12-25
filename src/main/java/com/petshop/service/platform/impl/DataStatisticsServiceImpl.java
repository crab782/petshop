package com.petshop.service.platform.impl;

import com.petshop.service.platform.DataStatisticsService;
import com.petshop.dto.platform.*;
import java.time.LocalDate;
import java.util.concurrent.CompletableFuture;
import org.springframework.stereotype.Service;

@Service
public class DataStatisticsServiceImpl implements DataStatisticsService {

    @Override
    public DataOverviewDTO getOverview() {
        return null;
    }

    @Override
    public RevenueStatsDTO getRevenueStats(LocalDate startDate, LocalDate endDate) {
        return null;
    }

    @Override
    public OrderStatsDTO getOrderStats(LocalDate startDate, LocalDate endDate) {
        return null;
    }

    @Override
    public UserStatsDTO getUserStats(LocalDate startDate, LocalDate endDate) {
        return null;
    }

    @Override
    public ShopStatsDTO getShopStats(LocalDate startDate, LocalDate endDate) {
        return null;
    }

    @Override
    public ProductStatsDTO getProductStats(LocalDate startDate, LocalDate endDate) {
        return null;
    }

    @Override
    public CompletableFuture<DataOverviewDTO> getOverviewAsync() {
        return null;
    }

    @Override
    public CompletableFuture<RevenueStatsDTO> getRevenueStatsAsync(LocalDate startDate, LocalDate endDate) {
        return null;
    }

    @Override
    public CompletableFuture<OrderStatsDTO> getOrderStatsAsync(LocalDate startDate, LocalDate endDate) {
        return null;
    }

    @Override
    public void clearCache() {
        // TODO
    }

}