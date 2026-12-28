package com.petshop.controller.api;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.dto.audit.AuditAlertStatsDTO;
import com.petshop.dto.audit.AuditApiStatsDTO;
import com.petshop.dto.audit.AuditLoginStatsDTO;
import com.petshop.dto.audit.AuditOperationLogStatsDTO;
import com.petshop.service.audit.AuditApiLogService;
import com.petshop.service.audit.AuditLoginLogService;
import com.petshop.service.audit.AuditOperationLogService;
import com.petshop.service.audit.AuditSecurityAlertService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.converter.json.MappingJackson2HttpMessageConverter;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
@DisplayName("AuditDashboardController 单元测试")
class AuditDashboardControllerTest {

    @Mock
    private AuditOperationLogService auditOperationLogService;

    @Mock
    private AuditLoginLogService auditLoginLogService;

    @Mock
    private AuditApiLogService auditApiLogService;

    @Mock
    private AuditSecurityAlertService auditSecurityAlertService;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        AuditDashboardController controller = new AuditDashboardController();
        ReflectionTestUtils.setField(controller, "auditOperationLogService", auditOperationLogService);
        ReflectionTestUtils.setField(controller, "auditLoginLogService", auditLoginLogService);
        ReflectionTestUtils.setField(controller, "auditApiLogService", auditApiLogService);
        ReflectionTestUtils.setField(controller, "auditSecurityAlertService", auditSecurityAlertService);
        mockMvc = MockMvcBuilders.standaloneSetup(controller)
                .setMessageConverters(new MappingJackson2HttpMessageConverter(new ObjectMapper()))
                .build();
    }

    @Nested
    @DisplayName("概览接口")
    class OverviewTests {

        @Test
        @DisplayName("概览聚合四类统计并返回统一信封")
        void overviewAggregatesFourStats() throws Exception {
            // Arrange
            AuditOperationLogStatsDTO opStats = new AuditOperationLogStatsDTO();
            opStats.setTotalCount(11L);
            AuditLoginStatsDTO loginStats = new AuditLoginStatsDTO();
            loginStats.setTotalCount(22L);
            AuditApiStatsDTO apiStats = new AuditApiStatsDTO();
            apiStats.setTotalCount(33L);
            AuditAlertStatsDTO alertStats = new AuditAlertStatsDTO();
            alertStats.setTotalCount(44L);
            when(auditOperationLogService.getStats(any())).thenReturn(opStats);
            when(auditLoginLogService.getStats(any())).thenReturn(loginStats);
            when(auditApiLogService.getStats(any())).thenReturn(apiStats);
            when(auditSecurityAlertService.getStats(any())).thenReturn(alertStats);

            // Act & Assert
            mockMvc.perform(get("/api/admin/audit/dashboard/overview"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.data.operationLog.totalCount").value(11))
                    .andExpect(jsonPath("$.data.loginLog.totalCount").value(22))
                    .andExpect(jsonPath("$.data.apiLog.totalCount").value(33))
                    .andExpect(jsonPath("$.data.securityAlert.totalCount").value(44));
        }

        @Test
        @DisplayName("概览会分别调用四个统计服务")
        void overviewCallsAllFourServices() throws Exception {
            // Arrange
            when(auditOperationLogService.getStats(any())).thenReturn(null);
            when(auditLoginLogService.getStats(any())).thenReturn(null);
            when(auditApiLogService.getStats(any())).thenReturn(null);
            when(auditSecurityAlertService.getStats(any())).thenReturn(null);

            // Act
            mockMvc.perform(get("/api/admin/audit/dashboard/overview"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200));

            // Assert
            verify(auditOperationLogService).getStats(any());
            verify(auditLoginLogService).getStats(any());
            verify(auditApiLogService).getStats(any());
            verify(auditSecurityAlertService).getStats(any());
        }
    }

    @Nested
    @DisplayName("详细统计接口")
    class StatsTests {

        @Test
        @DisplayName("不传 type 时返回四类统计 key")
        void statsWithoutTypeReturnsAllKeys() throws Exception {
            // Arrange
            when(auditOperationLogService.getStats(any())).thenReturn(new AuditOperationLogStatsDTO());
            when(auditLoginLogService.getStats(any())).thenReturn(new AuditLoginStatsDTO());
            when(auditApiLogService.getStats(any())).thenReturn(new AuditApiStatsDTO());
            when(auditSecurityAlertService.getStats(any())).thenReturn(new AuditAlertStatsDTO());

            // Act & Assert
            mockMvc.perform(get("/api/admin/audit/dashboard/stats"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.operation").exists())
                    .andExpect(jsonPath("$.data.login").exists())
                    .andExpect(jsonPath("$.data.api").exists())
                    .andExpect(jsonPath("$.data.alert").exists());
        }

        @Test
        @DisplayName("传入 type=login 时只返回 login 统计")
        void statsWithTypeReturnsOnlySelectedKey() throws Exception {
            // Arrange
            AuditLoginStatsDTO loginStats = new AuditLoginStatsDTO();
            loginStats.setTotalCount(7L);
            when(auditLoginLogService.getStats(any())).thenReturn(loginStats);

            // Act & Assert
            mockMvc.perform(get("/api/admin/audit/dashboard/stats").param("type", "login"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.login.totalCount").value(7))
                    .andExpect(jsonPath("$.data.operation").doesNotExist())
                    .andExpect(jsonPath("$.data.api").doesNotExist())
                    .andExpect(jsonPath("$.data.alert").doesNotExist());
        }

        @Test
        @DisplayName("传入未知 type 时返回空统计对象")
        void statsWithUnknownTypeReturnsEmptyMap() throws Exception {
            // Act & Assert
            mockMvc.perform(get("/api/admin/audit/dashboard/stats").param("type", "unknown"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.data").isEmpty());
        }
    }
}
