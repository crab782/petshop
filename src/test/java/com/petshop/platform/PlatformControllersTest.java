package com.petshop.platform;

import com.petshop.controller.api.ConfigCenterController;
import com.petshop.controller.api.admin.DataStatisticsController;
import com.petshop.controller.api.admin.OperationController;
import com.petshop.controller.api.admin.PlatformInfoController;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.ConfigCenterDTO;
import com.petshop.dto.platform.PlatformInfoDTO;
import com.petshop.entity.OperationUser;
import com.petshop.service.ConfigCenterService;
import com.petshop.service.platform.DataExportService;
import com.petshop.service.platform.DataStatisticsService;
import com.petshop.service.platform.DataWarningService;
import com.petshop.service.platform.OperationAttendanceService;
import com.petshop.service.platform.OperationPerformanceService;
import com.petshop.service.platform.OperationRoleService;
import com.petshop.service.platform.OperationSalaryService;
import com.petshop.service.platform.OperationUserService;
import com.petshop.service.platform.PlatformAnnouncementService;
import com.petshop.service.platform.PlatformInfoService;
import com.petshop.service.platform.PlatformRuleService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("platform 模块控制器单元测试")
class PlatformControllersTest {

    @Mock private DataStatisticsService dataStatisticsService;
    @Mock private DataExportService dataExportService;
    @Mock private DataWarningService dataWarningService;
    @Mock private OperationUserService operationUserService;
    @Mock private OperationRoleService operationRoleService;
    @Mock private OperationAttendanceService operationAttendanceService;
    @Mock private OperationSalaryService operationSalaryService;
    @Mock private OperationPerformanceService operationPerformanceService;
    @Mock private PlatformInfoService platformInfoService;
    @Mock private PlatformAnnouncementService platformAnnouncementService;
    @Mock private PlatformRuleService platformRuleService;
    @Mock private ConfigCenterService configCenterService;

    private DataStatisticsController dataController;
    private OperationController operationController;
    private PlatformInfoController platformInfoController;
    private ConfigCenterController configController;

    @BeforeEach
    void setUp() {
        dataController = new DataStatisticsController();
        ReflectionTestUtils.setField(dataController, "dataStatisticsService", dataStatisticsService);
        ReflectionTestUtils.setField(dataController, "dataExportService", dataExportService);
        ReflectionTestUtils.setField(dataController, "dataWarningService", dataWarningService);

        operationController = new OperationController();
        ReflectionTestUtils.setField(operationController, "operationUserService", operationUserService);
        ReflectionTestUtils.setField(operationController, "operationRoleService", operationRoleService);
        ReflectionTestUtils.setField(operationController, "operationAttendanceService", operationAttendanceService);
        ReflectionTestUtils.setField(operationController, "operationSalaryService", operationSalaryService);
        ReflectionTestUtils.setField(operationController, "operationPerformanceService", operationPerformanceService);

        platformInfoController = new PlatformInfoController();
        ReflectionTestUtils.setField(platformInfoController, "platformInfoService", platformInfoService);
        ReflectionTestUtils.setField(platformInfoController, "platformAnnouncementService", platformAnnouncementService);
        ReflectionTestUtils.setField(platformInfoController, "platformRuleService", platformRuleService);

        configController = new ConfigCenterController();
        ReflectionTestUtils.setField(configController, "configCenterService", configCenterService);
    }

    @Nested
    @DisplayName("DataStatisticsController")
    class DataTests {
        @Test
        @DisplayName("未认证时概览返回 401")
        void overviewUnauth() {
            ResponseEntity<?> response = dataController.getOverview();
            assertThat(response.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
        }
    }

    @Nested
    @DisplayName("OperationController")
    class OperationTests {
        @Test
        @DisplayName("运营人员列表委托服务并返回分页结果")
        void usersDelegate() {
            com.baomidou.mybatisplus.extension.plugins.pagination.Page<OperationUser> page = new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(1, 10);
            page.setRecords(List.of());
            page.setTotal(0);
            // PageImpl.getTotal defaults 0, getPages 0
            when(operationUserService.getUsers(null, null, null, 0, 10)).thenReturn(page);
            ResponseEntity<ApiResponse<Map<String, Object>>> response = operationController.getUsers(null, null, null, 0, 10);
            assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
            assertThat(response.getBody().getData().get("totalElements")).isEqualTo(0L);
        }
    }

    @Nested
    @DisplayName("PlatformInfoController")
    class PlatformInfoTests {
        @Test
        @DisplayName("获取平台信息委托服务")
        void infoDelegate() {
            PlatformInfoDTO dto = PlatformInfoDTO.builder().id(1).build();
            when(platformInfoService.getPlatformInfo()).thenReturn(dto);
            ResponseEntity<ApiResponse<PlatformInfoDTO>> response = platformInfoController.getPlatformInfo();
            assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
            assertThat(response.getBody().getData().getId()).isEqualTo(1);
        }
    }

    @Nested
    @DisplayName("ConfigCenterController")
    class ConfigTests {
        @Test
        @DisplayName("配置不存在返回 404")
        void notFound() {
            when(configCenterService.getConfigByKey("x")).thenReturn(null);
            assertThat(configController.getConfig("x").getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
        }

        @Test
        @DisplayName("配置值不存在返回 404")
        void valueNotFound() {
            when(configCenterService.getConfig("x")).thenReturn(null);
            assertThat(configController.getConfigValue("x").getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
        }

        @Test
        @DisplayName("删除失败返回 404")
        void deleteNotFound() {
            when(configCenterService.deleteConfig(1L)).thenReturn(false);
            assertThat(configController.deleteConfig(1L).getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
        }

        @Test
        @DisplayName("创建异常返回 500")
        void createError() {
            com.petshop.dto.ConfigItemRequest request = new com.petshop.dto.ConfigItemRequest();
            when(configCenterService.createConfig(request)).thenThrow(new RuntimeException("boom"));
            assertThat(configController.createConfig(request).getStatusCode()).isEqualTo(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}
