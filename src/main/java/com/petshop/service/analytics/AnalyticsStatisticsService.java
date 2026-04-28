package com.petshop.service.analytics;

import com.petshop.dto.analytics.BusinessStatsDTO;
import com.petshop.dto.analytics.DashboardStatsDTO;
import com.petshop.dto.analytics.ServiceAnalysisDTO;
import com.petshop.dto.analytics.UserAnalysisDTO;

import java.time.LocalDate;

public interface AnalyticsStatisticsService {

    DashboardStatsDTO getDashboardStats(LocalDate startDate, LocalDate endDate);

    DashboardStatsDTO.RealtimeMetrics getRealtimeMetrics();

    BusinessStatsDTO getBusinessStats(LocalDate startDate, LocalDate endDate, String metricType, Long shopId);

    UserAnalysisDTO getUserAnalysis(LocalDate startDate, LocalDate endDate);

    ServiceAnalysisDTO getServiceAnalysis(LocalDate startDate, LocalDate endDate, Long shopId, Long categoryId);

    void refreshDailyStats(LocalDate date);

    void refreshHourlyStats();

    void aggregateUserBehavior(LocalDate date);

    void aggregateBusinessMetrics(LocalDate date);

    void aggregateServiceStats(LocalDate date);
}
