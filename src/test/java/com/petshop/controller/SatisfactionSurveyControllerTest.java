package com.petshop.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.PlatformSatisfactionSurvey;
import com.petshop.service.CrmSatisfactionSurveyService;
import com.petshop.service.PlatformSatisfactionSurveyService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.ResponseEntity;
import org.springframework.test.util.ReflectionTestUtils;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("SatisfactionSurveyController 单元测试")
class SatisfactionSurveyControllerTest {

    @Mock
    private PlatformSatisfactionSurveyService platformSurveyService;

    @Mock
    private CrmSatisfactionSurveyService crmSurveyService;

    private SatisfactionSurveyController controller;

    @BeforeEach
    void setUp() {
        controller = new SatisfactionSurveyController();
        ReflectionTestUtils.setField(controller, "platformSurveyService", platformSurveyService);
        ReflectionTestUtils.setField(controller, "crmSurveyService", crmSurveyService);
    }

    private PlatformSatisfactionSurvey sampleSurvey() {
        PlatformSatisfactionSurvey survey = new PlatformSatisfactionSurvey();
        survey.setId(5);
        survey.setSurveyName("满意度调查");
        return survey;
    }

    @Nested
    @DisplayName("查询接口")
    class QueryTests {

        @Test
        @DisplayName("平台调查列表返回 Page 数据与统一信封")
        void listReturnsPage() {
            // Arrange
            when(platformSurveyService.page(1, 10)).thenReturn(new Page<>());

            // Act
            ResponseEntity<ApiResponse<Page<PlatformSatisfactionSurvey>>> response =
                    controller.getPlatformSurveys(1, 10, null, null);

            // Assert
            assertThat(response.getStatusCode().value()).isEqualTo(200);
            assertThat(response.getBody().getCode()).isEqualTo(200);
            assertThat(response.getBody().getData().getRecords()).isEmpty();
            assertThat(response.getBody().getData().getTotal()).isZero();
        }

        @Test
        @DisplayName("活跃调查列表返回服务层数组")
        void activeReturnsList() {
            // Arrange
            when(platformSurveyService.listActiveSurveys()).thenReturn(java.util.List.of(sampleSurvey()));

            // Act
            ResponseEntity<ApiResponse<java.util.List<PlatformSatisfactionSurvey>>> response =
                    controller.getActivePlatformSurveys();

            // Assert
            assertThat(response.getBody().getCode()).isEqualTo(200);
            assertThat(response.getBody().getData()).hasSize(1);
        }

        @Test
        @DisplayName("调查详情不存在时返回 HTTP 400 与业务码 404")
        void missingDetailReturns400WithCode404() {
            // Arrange
            when(platformSurveyService.getById(999)).thenReturn(null);

            // Act
            ResponseEntity<ApiResponse<PlatformSatisfactionSurvey>> response =
                    controller.getPlatformSurvey(999);

            // Assert
            assertThat(response.getStatusCode().value()).isEqualTo(400);
            assertThat(response.getBody().getCode()).isEqualTo(404);
            assertThat(response.getBody().getMessage()).isEqualTo("调查不存在");
        }
    }

    @Nested
    @DisplayName("写操作接口")
    class WriteTests {

        @Test
        @DisplayName("创建调查返回成功消息与创建结果")
        void createReturnsSuccess() {
            // Arrange
            when(platformSurveyService.create(any())).thenReturn(sampleSurvey());

            // Act
            ResponseEntity<ApiResponse<PlatformSatisfactionSurvey>> response =
                    controller.createPlatformSurvey(new PlatformSatisfactionSurvey());

            // Assert
            assertThat(response.getBody().getMessage()).isEqualTo("调查创建成功");
            assertThat(response.getBody().getData().getId()).isEqualTo(5);
        }

        @Test
        @DisplayName("删除不存在的调查返回 HTTP 400 与消息“调查不存在”")
        void deleteMissingReturns400() {
            // Arrange
            when(platformSurveyService.deleteById(999)).thenReturn(false);

            // Act
            ResponseEntity<ApiResponse<Void>> response = controller.deletePlatformSurvey(999);

            // Assert
            assertThat(response.getStatusCode().value()).isEqualTo(400);
            assertThat(response.getBody().getCode()).isEqualTo(400);
            assertThat(response.getBody().getMessage()).isEqualTo("调查不存在");
        }

        @Test
        @DisplayName("删除存在的调查返回成功消息并调用服务")
        void deleteExistingReturnsSuccess() {
            // Arrange
            when(platformSurveyService.deleteById(5)).thenReturn(true);

            // Act
            ResponseEntity<ApiResponse<Void>> response = controller.deletePlatformSurvey(5);

            // Assert
            assertThat(response.getStatusCode().value()).isEqualTo(200);
            assertThat(response.getBody().getMessage()).isEqualTo("调查删除成功");
            assertThat(response.getBody().getData()).isNull();
            verify(platformSurveyService).deleteById(5);
        }
    }
}
