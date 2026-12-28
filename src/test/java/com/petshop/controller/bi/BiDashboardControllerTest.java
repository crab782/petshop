package com.petshop.controller.bi;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.service.bi.BiDashboardService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.converter.json.MappingJackson2HttpMessageConverter;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.HashMap;
import java.util.Map;

import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.assertj.core.api.Assertions.assertThat;

@ExtendWith(MockitoExtension.class)
@DisplayName("BiDashboardController 单元测试")
class BiDashboardControllerTest {

    @Mock
    private BiDashboardService biDashboardService;

    @InjectMocks
    private BiDashboardController controller;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        controller = new BiDashboardController();
        ReflectionTestUtils.setField(controller, "biDashboardService", biDashboardService);
        mockMvc = MockMvcBuilders.standaloneSetup(controller)
                .setMessageConverters(new MappingJackson2HttpMessageConverter(new ObjectMapper()))
                .build();
    }

    private Map<String, Object> sampleData() {
        Map<String, Object> data = new HashMap<>();
        data.put("totalUsers", 10);
        data.put("totalOrders", 20);
        return data;
    }

    @Nested
    @DisplayName("概览接口")
    class OverviewTests {

        @Test
        @DisplayName("获取概览数据 - 成功返回 ApiResponse.data")
        void testGetOverview_Success() throws Exception {
            // Arrange
            when(biDashboardService.getOverviewData()).thenReturn(sampleData());

            // Act & Assert
            mockMvc.perform(get("/api/admin/bi/dashboard/overview"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.message").value("success"))
                    .andExpect(jsonPath("$.data.totalUsers").value(10))
                    .andExpect(jsonPath("$.data.totalOrders").value(20));
            verify(biDashboardService).getOverviewData();
        }

        @Test
        @DisplayName("获取概览数据 - 服务异常时返回错误信封")
        void testGetOverview_ServiceError() throws Exception {
            // Arrange
            when(biDashboardService.getOverviewData()).thenThrow(new RuntimeException("db down"));

            // Act & Assert
            mockMvc.perform(get("/api/admin/bi/dashboard/overview"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(500))
                    .andExpect(jsonPath("$.message").value("获取概览数据失败：db down"));
        }
    }

    @Nested
    @DisplayName("趋势接口")
    class TrendsTests {

        @Test
        @DisplayName("获取趋势数据 - 传递日期与指标类型")
        void testGetTrends_PassesParams() throws Exception {
            // Arrange
            when(biDashboardService.getTrendData(eq("2024-01-01"), eq("2024-01-31"), eq("orders")))
                    .thenReturn(sampleData());

            // Act & Assert
            mockMvc.perform(get("/api/admin/bi/dashboard/trends")
                            .param("startDate", "2024-01-01")
                            .param("endDate", "2024-01-31")
                            .param("metricType", "orders"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200));
            verify(biDashboardService).getTrendData("2024-01-01", "2024-01-31", "orders");
        }

        @Test
        @DisplayName("获取趋势数据 - 未传参数时使用默认指标 revenue")
        void testGetTrends_DefaultMetricType() throws Exception {
            // Arrange
            when(biDashboardService.getTrendData(eq(null), eq(null), eq("revenue")))
                    .thenReturn(sampleData());

            // Act & Assert
            mockMvc.perform(get("/api/admin/bi/dashboard/trends"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200));
            verify(biDashboardService).getTrendData(null, null, "revenue");
        }
    }

    @Nested
    @DisplayName("排行与告警接口")
    class RankingAndAlertTests {

        @Test
        @DisplayName("获取排行数据 - 默认类型 shops、条数 10")
        void testGetRankings_DefaultParams() throws Exception {
            // Arrange
            when(biDashboardService.getRankingData(eq("shops"), eq(10))).thenReturn(sampleData());

            // Act & Assert
            mockMvc.perform(get("/api/admin/bi/dashboard/rankings"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200));
            verify(biDashboardService).getRankingData("shops", 10);
        }

        @Test
        @DisplayName("获取告警数据 - 使用请求的 limit")
        void testGetAlerts_PassesLimit() throws Exception {
            // Arrange
            when(biDashboardService.getAlertData(anyInt())).thenReturn(sampleData());

            // Act & Assert
            mockMvc.perform(get("/api/admin/bi/dashboard/alerts").param("limit", "5"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200));
            verify(biDashboardService).getAlertData(5);
        }
    }

    @Nested
    @DisplayName("实时接口")
    class RealtimeTests {

        @Test
        @DisplayName("获取实时数据 - 成功返回对象")
        void testGetRealtime_Success() throws Exception {
            // Arrange
            Map<String, Object> data = sampleData();
            when(biDashboardService.getRealtimeData()).thenReturn(data);

            // Act
            String content = mockMvc.perform(get("/api/admin/bi/dashboard/realtime"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andReturn().getResponse().getContentAsString();

            // Assert
            assertThat(content).contains("totalUsers").contains("totalOrders");
            verify(biDashboardService).getRealtimeData();
        }
    }
}
