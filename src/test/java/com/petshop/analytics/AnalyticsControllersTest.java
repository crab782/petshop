package com.petshop.analytics;

import com.petshop.controller.api.AnalyticsStatisticsController;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.analytics.DashboardStatsDTO;
import com.petshop.service.analytics.AnalyticsStatisticsService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("analytics 模块控制器单元测试")
class AnalyticsControllersTest {

    @Mock private AnalyticsStatisticsService statisticsService;

    private AnalyticsStatisticsController controller;

    @BeforeEach
    void setUp() {
        controller = new AnalyticsStatisticsController(statisticsService);
    }

    @Nested
    @DisplayName("AnalyticsStatisticsController")
    class Tests {
        @Test
        @DisplayName("仪表盘统计委托服务")
        void dashboard() {
            DashboardStatsDTO dto = new DashboardStatsDTO();
            when(statisticsService.getDashboardStats(org.mockito.ArgumentMatchers.any(LocalDate.class), org.mockito.ArgumentMatchers.any(LocalDate.class))).thenReturn(dto);
            ApiResponse<DashboardStatsDTO> response = controller.getDashboardStats(null, null);
            assertThat(response.isSuccess()).isTrue();
            assertThat(response.getData()).isSameAs(dto);
        }

        @Test
        @DisplayName("实时指标委托服务")
        void realtime() {
            DashboardStatsDTO.RealtimeMetrics metrics = new DashboardStatsDTO.RealtimeMetrics();
            when(statisticsService.getRealtimeMetrics()).thenReturn(metrics);
            ApiResponse<DashboardStatsDTO.RealtimeMetrics> response = controller.getRealtimeMetrics();
            assertThat(response.isSuccess()).isTrue();
            assertThat(response.getData()).isSameAs(metrics);
        }
    }
}
