package com.petshop.risk;

import com.petshop.controller.api.risk.RiskDashboardController;
import com.petshop.dto.ApiResponse;
import com.petshop.service.risk.RiskDashboardService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("risk 模块控制器单元测试")
class RiskControllersTest {

    @Mock private RiskDashboardService riskDashboardService;

    private RiskDashboardController controller;

    @BeforeEach
    void setUp() {
        controller = new RiskDashboardController(riskDashboardService);
    }

    @Nested
    @DisplayName("RiskDashboardController")
    class Tests {
        @Test
        @DisplayName("概览委托服务")
        void overview() {
            Map<String, Object> map = Map.of("total", 0);
            when(riskDashboardService.getOverview("day")).thenReturn(map);
            ApiResponse<Map<String, Object>> response = controller.getOverview("day");
            assertThat(response.isSuccess()).isTrue();
            assertThat(response.getData()).isSameAs(map);
        }

        @Test
        @DisplayName("趋势委托服务")
        void trend() {
            Map<String, Object> map = Map.of("trend", "ok");
            when(riskDashboardService.getRiskTrend("2026-01-01", "2026-01-31", "day", null)).thenReturn(map);
            ApiResponse<Map<String, Object>> response = controller.getRiskTrend("2026-01-01", "2026-01-31", "day", null);
            assertThat(response.isSuccess()).isTrue();
            assertThat(response.getData()).isSameAs(map);
        }
    }
}
