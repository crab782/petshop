package com.petshop.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.entity.MonitoringAlert;
import com.petshop.service.MonitoringService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.http.converter.json.MappingJackson2HttpMessageConverter;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;
import java.util.Map;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
@DisplayName("MonitoringController 单元测试")
class MonitoringControllerTest {

    @Mock
    private MonitoringService monitoringService;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        MonitoringController controller = new MonitoringController();
        ReflectionTestUtils.setField(controller, "monitoringService", monitoringService);
        mockMvc = MockMvcBuilders.standaloneSetup(controller)
                .setMessageConverters(new MappingJackson2HttpMessageConverter(new ObjectMapper()))
                .build();
    }

    private MonitoringAlert alert() {
        MonitoringAlert alert = new MonitoringAlert();
        alert.setId(1L);
        alert.setAlertType("service_health");
        alert.setAlertLevel("warning");
        alert.setTitle("订单服务告警");
        return alert;
    }

    @Nested
    @DisplayName("告警创建与检查接口")
    class WriteTests {

        @Test
        @DisplayName("创建告警返回 200、消息“告警创建成功”与告警 ID")
        void createAlertReturnsSuccessEnvelope() throws Exception {
            // Arrange
            when(monitoringService.createAlert(any())).thenReturn(123L);

            // Act & Assert
            mockMvc.perform(post("/api/v1/monitoring/alerts")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"alertType\":\"service_health\",\"alertLevel\":\"warning\",\"title\":\"告警\"}"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.message").value("告警创建成功"))
                    .andExpect(jsonPath("$.data").value(123))
                    .andExpect(jsonPath("$.success").value(true));
            verify(monitoringService).createAlert(any());
        }

        @Test
        @DisplayName("创建告警缺少必填字段返回 400 且不调用服务")
        void createAlertMissingRequiredReturns400() throws Exception {
            // Act & Assert
            mockMvc.perform(post("/api/v1/monitoring/alerts")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{}"))
                    .andExpect(status().isBadRequest());
            verifyNoInteractions(monitoringService);
        }

        @Test
        @DisplayName("创建告警标题超过 200 字符返回 400")
        void createAlertTitleTooLongReturns400() throws Exception {
            // Arrange
            String longTitle = "x".repeat(201);
            String body = "{\"alertType\":\"service_health\",\"alertLevel\":\"warning\",\"title\":\"" + longTitle + "\"}";

            // Act & Assert
            mockMvc.perform(post("/api/v1/monitoring/alerts")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(body))
                    .andExpect(status().isBadRequest());
            verifyNoInteractions(monitoringService);
        }

        @Test
        @DisplayName("健康检查返回 200 与统一信封，data 为服务返回的 Map")
        void checkServiceHealthReturnsSuccessEnvelope() throws Exception {
            // Arrange
            when(monitoringService.checkServiceHealth(any())).thenReturn(Map.of("status", "healthy", "score", 100));

            // Act & Assert
            mockMvc.perform(post("/api/v1/monitoring/health")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"serviceName\":\"order-service\"}"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.message").value("success"))
                    .andExpect(jsonPath("$.data.status").value("healthy"))
                    .andExpect(jsonPath("$.data.score").value(100));
            verify(monitoringService).checkServiceHealth(any());
        }

        @Test
        @DisplayName("健康检查缺少 serviceName 返回 400")
        void checkServiceHealthMissingNameReturns400() throws Exception {
            // Act & Assert
            mockMvc.perform(post("/api/v1/monitoring/health")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{}"))
                    .andExpect(status().isBadRequest());
            verifyNoInteractions(monitoringService);
        }

        @Test
        @DisplayName("异常检测把 metricType 与 threshold 传给服务并返回统一信封")
        void detectAnomalyPassesQueryParams() throws Exception {
            // Arrange
            when(monitoringService.detectAnomaly("cpu_usage", 90.0))
                    .thenReturn(Map.of("anomaly", true, "metricType", "cpu_usage"));

            // Act & Assert
            mockMvc.perform(post("/api/v1/monitoring/anomaly")
                            .param("metricType", "cpu_usage")
                            .param("threshold", "90"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.message").value("success"))
                    .andExpect(jsonPath("$.data.anomaly").value(true));
            verify(monitoringService).detectAnomaly("cpu_usage", 90.0);
        }
    }

    @Nested
    @DisplayName("告警查询接口")
    class QueryTests {

        @Test
        @DisplayName("按状态查询返回告警列表")
        void getAlertsByStatusReturnsList() throws Exception {
            // Arrange
            when(monitoringService.getAlertsByStatus("pending")).thenReturn(List.of(alert()));

            // Act & Assert
            mockMvc.perform(get("/api/v1/monitoring/alerts/status/pending"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.data[0].id").value(1))
                    .andExpect(jsonPath("$.data[0].title").value("订单服务告警"));
            verify(monitoringService).getAlertsByStatus("pending");
        }

        @Test
        @DisplayName("告警详情返回对应告警实体")
        void getAlertByIdReturnsAlert() throws Exception {
            // Arrange
            when(monitoringService.getAlertById(1L)).thenReturn(alert());

            // Act & Assert
            mockMvc.perform(get("/api/v1/monitoring/alerts/1"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.data.alertLevel").value("warning"));
            verify(monitoringService).getAlertById(1L);
        }

        @Test
        @DisplayName("告警统计返回统一信封与统计 Map")
        void getAlertStatisticsReturnsMap() throws Exception {
            // Arrange
            when(monitoringService.getAlertStatistics()).thenReturn(Map.of("total", 5, "pending", 2));

            // Act & Assert
            mockMvc.perform(get("/api/v1/monitoring/alerts/statistics"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.data.total").value(5))
                    .andExpect(jsonPath("$.data.pending").value(2));
            verify(monitoringService).getAlertStatistics();
        }

        @Test
        @DisplayName("按服务名称查询透传 serviceName 并返回列表")
        void getAlertsByServiceNameDelegates() throws Exception {
            // Arrange
            when(monitoringService.getAlertsByServiceName("order-service")).thenReturn(List.of(alert()));

            // Act & Assert
            mockMvc.perform(get("/api/v1/monitoring/alerts/service/order-service"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data[0].id").value(1));
            verify(monitoringService).getAlertsByServiceName("order-service");
        }

        @Test
        @DisplayName("按告警级别查询透传 alertLevel 并返回列表")
        void getAlertsByAlertLevelDelegates() throws Exception {
            // Arrange
            when(monitoringService.getAlertsByAlertLevel("critical")).thenReturn(List.of(alert()));

            // Act & Assert
            mockMvc.perform(get("/api/v1/monitoring/alerts/level/critical"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data[0].alertLevel").value("warning"));
            verify(monitoringService).getAlertsByAlertLevel("critical");
        }
    }

    @Nested
    @DisplayName("告警动作接口")
    class ActionTests {

        @Test
        @DisplayName("通知成功返回“通知发送成功”与 data=true")
        void notifySuccessReturnsMessage() throws Exception {
            // Arrange
            when(monitoringService.sendAlertNotification(1L)).thenReturn(true);

            // Act & Assert
            mockMvc.perform(post("/api/v1/monitoring/alerts/1/notify"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.message").value("通知发送成功"))
                    .andExpect(jsonPath("$.data").value(true));
        }

        @Test
        @DisplayName("通知失败返回“通知发送失败”与 data=false")
        void notifyFailureReturnsMessage() throws Exception {
            // Arrange
            when(monitoringService.sendAlertNotification(1L)).thenReturn(false);

            // Act & Assert
            mockMvc.perform(post("/api/v1/monitoring/alerts/1/notify"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.message").value("通知发送失败"))
                    .andExpect(jsonPath("$.data").value(false));
        }

        @Test
        @DisplayName("处理告警透传处理人、备注与解决方案，成功返回“处理成功”")
        void handleAlertPassesParamsAndReturnsSuccess() throws Exception {
            // Arrange
            when(monitoringService.handleAlert(1L, 2L, "admin", "备注", "重启服务")).thenReturn(true);

            // Act & Assert
            mockMvc.perform(post("/api/v1/monitoring/alerts/1/handle")
                            .param("handlerId", "2")
                            .param("handlerName", "admin")
                            .param("handleRemark", "备注")
                            .param("solution", "重启服务"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.message").value("处理成功"))
                    .andExpect(jsonPath("$.data").value(true));
            verify(monitoringService).handleAlert(eq(1L), eq(2L), eq("admin"), eq("备注"), eq("重启服务"));
        }

        @Test
        @DisplayName("处理告警失败返回“处理失败”与 data=false")
        void handleAlertFailureReturnsMessage() throws Exception {
            // Arrange
            when(monitoringService.handleAlert(eq(1L), eq(1L), eq(null), eq(null), eq(null))).thenReturn(false);

            // Act & Assert
            mockMvc.perform(post("/api/v1/monitoring/alerts/1/handle").param("handlerId", "1"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.message").value("处理失败"))
                    .andExpect(jsonPath("$.data").value(false));
        }

        @Test
        @DisplayName("忽略告警透传参数，成功返回“忽略成功”")
        void ignoreAlertPassesParamsAndReturnsSuccess() throws Exception {
            // Arrange
            when(monitoringService.ignoreAlert(1L, 3L, "ops", "已知噪音")).thenReturn(true);

            // Act & Assert
            mockMvc.perform(post("/api/v1/monitoring/alerts/1/ignore")
                            .param("handlerId", "3")
                            .param("handlerName", "ops")
                            .param("handleRemark", "已知噪音"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.message").value("忽略成功"))
                    .andExpect(jsonPath("$.data").value(true));
            verify(monitoringService).ignoreAlert(1L, 3L, "ops", "已知噪音");
        }

        @Test
        @DisplayName("忽略告警失败返回“忽略失败”与 data=false")
        void ignoreAlertFailureReturnsMessage() throws Exception {
            // Arrange
            when(monitoringService.ignoreAlert(eq(1L), eq(1L), eq(null), eq(null))).thenReturn(false);

            // Act & Assert
            mockMvc.perform(post("/api/v1/monitoring/alerts/1/ignore").param("handlerId", "1"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.message").value("忽略失败"))
                    .andExpect(jsonPath("$.data").value(false));
        }
    }
}
