package com.petshop.controller;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.response.PageResult;
import com.petshop.entity.exception.ExceptionRecord;
import com.petshop.service.ExceptionRecordService;
import com.petshop.service.exception.ExceptionHandleResult;
import com.petshop.service.exception.ExceptionHandlerService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("ExceptionController 单元测试")
class ExceptionControllerTest {

    @Mock
    private ExceptionRecordService exceptionRecordService;

    @Mock
    private ExceptionHandlerService exceptionHandlerService;

    private ExceptionController controller;

    @BeforeEach
    void setUp() {
        controller = new ExceptionController();
        ReflectionTestUtils.setField(controller, "exceptionRecordService", exceptionRecordService);
        ReflectionTestUtils.setField(controller, "exceptionHandlerService", exceptionHandlerService);
    }

    private ExceptionRecord record() {
        ExceptionRecord record = new ExceptionRecord();
        record.setId(1L);
        record.setTitle("订单异常");
        return record;
    }

    @Nested
    @DisplayName("查询接口")
    class QueryTests {

        @Test
        @DisplayName("列表查询返回服务层记录并按分页参数填充 PageResult")
        void listBuildsPageResultFromServiceList() {
            // Arrange
            when(exceptionRecordService.list()).thenReturn(List.of(record()));

            // Act
            ApiResponse<PageResult<ExceptionRecord>> response = controller.list(null, null, null, null, null, 2, 50);

            // Assert
            assertThat(response.getCode()).isEqualTo(200);
            assertThat(response.getData().getList()).hasSize(1);
            assertThat(response.getData().getTotal()).isEqualTo(1L);
            assertThat(response.getData().getPageNum()).isEqualTo(2);
            assertThat(response.getData().getPageSize()).isEqualTo(50);
        }

        @Test
        @DisplayName("详情存在时返回记录")
        void detailReturnsRecordWhenPresent() {
            // Arrange
            when(exceptionRecordService.getById(1L)).thenReturn(record());

            // Act
            ApiResponse<ExceptionRecord> response = controller.getDetail(1L);

            // Assert
            assertThat(response.getCode()).isEqualTo(200);
            assertThat(response.getData().getId()).isEqualTo(1L);
            verify(exceptionRecordService).getById(1L);
        }

        @Test
        @DisplayName("详情不存在时返回 HTTP 200 与业务码 500“异常记录不存在”")
        void detailMissingReturnsBusinessError() {
            // Arrange
            when(exceptionRecordService.getById(999L)).thenReturn(null);

            // Act
            ApiResponse<ExceptionRecord> response = controller.getDetail(999L);

            // Assert
            assertThat(response.getCode()).isEqualTo(500);
            assertThat(response.getMessage()).isEqualTo("异常记录不存在");
            assertThat(response.getData()).isNull();
        }

        @Test
        @DisplayName("统计查询在提供时间范围时追加按等级与按类型统计")
        void statisticsAddsLevelAndTypeWhenTimeRangeGiven() {
            // Arrange
            LocalDateTime start = LocalDateTime.now().minusDays(7);
            LocalDateTime end = LocalDateTime.now();
            Map<String, Object> stats = new HashMap<>();
            stats.put("total", 3);
            when(exceptionRecordService.getExceptionStatistics(1, "pending", start, end)).thenReturn(stats);
            when(exceptionRecordService.countByLevel(start, end)).thenReturn(List.of(Map.of("level", 1, "count", 2)));
            when(exceptionRecordService.countByType(start, end)).thenReturn(List.of(Map.of("type", 1, "count", 3)));

            // Act
            ApiResponse<Map<String, Object>> response = controller.getStatistics(1, "pending", start, end);

            // Assert
            assertThat(response.getData()).containsKey("byLevel");
            assertThat(response.getData()).containsKey("byType");
            assertThat(response.getData().get("total")).isEqualTo(3);
        }

        @Test
        @DisplayName("处理进度委托处理服务返回")
        void progressDelegatesToHandlerService() {
            // Arrange
            when(exceptionHandlerService.getProcessProgress(1L)).thenReturn(Map.of("success", true, "status", "PENDING"));

            // Act
            ApiResponse<Map<String, Object>> response = controller.getProgress(1L);

            // Assert
            assertThat(response.getData().get("status")).isEqualTo("PENDING");
            verify(exceptionHandlerService).getProcessProgress(1L);
        }

        @Test
        @DisplayName("导出异常委托导出服务并返回 data")
        void exportDelegatesIdsAndFormat() {
            // Arrange
            byte[] data = new byte[]{1, 2, 3};
            when(exceptionRecordService.exportExceptions(List.of(1L, 2L), "csv")).thenReturn(data);

            // Act
            ApiResponse<byte[]> response = controller.export(List.of(1L, 2L), "csv");

            // Assert
            assertThat(response.getData()).containsExactly(1, 2, 3);
            verify(exceptionRecordService).exportExceptions(List.of(1L, 2L), "csv");
        }
    }

    @Nested
    @DisplayName("写操作接口")
    class WriteTests {

        @Test
        @DisplayName("分配成功返回“分配成功”，失败返回业务码 500“分配失败”")
        void assignSuccessAndFailure() {
            // Arrange
            when(exceptionRecordService.assignException(1L, 9L, "客服", "处理"))
                    .thenReturn(true, false);

            // Act
            ApiResponse<String> success = controller.assign(1L, 9L, "客服", "处理");
            ApiResponse<String> failure = controller.assign(1L, 9L, "客服", "处理");

            // Assert
            assertThat(success.getCode()).isEqualTo(200);
            assertThat(success.getMessage()).isEqualTo("分配成功");
            assertThat(success.getData()).isNull();
            assertThat(failure.getCode()).isEqualTo(500);
            assertThat(failure.getMessage()).isEqualTo("分配失败");
        }

        @Test
        @DisplayName("解决异常成功时返回处理结果，失败时返回错误消息")
        void resolveSuccessAndFailure() {
            // Arrange
            ExceptionHandleResult successResult = ExceptionHandleResult.success(1L, "EX-1", "异常已解决");
            ExceptionHandleResult failureResult = ExceptionHandleResult.failure("异常记录不存在");
            when(exceptionHandlerService.resolve(1L, "方案", 9L, "客服")).thenReturn(successResult);
            when(exceptionHandlerService.resolve(2L, "方案", 9L, "客服")).thenReturn(failureResult);

            // Act
            ApiResponse<ExceptionHandleResult> success = controller.resolve(1L, "方案", 9L, "客服");
            ApiResponse<ExceptionHandleResult> failure = controller.resolve(2L, "方案", 9L, "客服");

            // Assert
            assertThat(success.getCode()).isEqualTo(200);
            assertThat(success.getData().getExceptionNo()).isEqualTo("EX-1");
            assertThat(failure.getCode()).isEqualTo(500);
            assertThat(failure.getMessage()).isEqualTo("异常记录不存在");
        }

        @Test
        @DisplayName("关闭异常委托处理服务并始终返回成功消息")
        void closeDelegatesAndReturnsSuccess() {
            // Act
            ApiResponse<String> response = controller.close(1L, "备注", 9L);

            // Assert
            verify(exceptionHandlerService).close(1L, "备注", 9L);
            assertThat(response.getCode()).isEqualTo(200);
            assertThat(response.getMessage()).isEqualTo("关闭成功");
            assertThat(response.getData()).isNull();
        }

        @Test
        @DisplayName("升级异常返回处理后的记录")
        void escalateReturnsRecord() {
            // Arrange
            when(exceptionHandlerService.escalate(1L, "超时")).thenReturn(record());

            // Act
            ApiResponse<ExceptionRecord> response = controller.escalate(1L, "超时");

            // Assert
            assertThat(response.getCode()).isEqualTo(200);
            assertThat(response.getData().getId()).isEqualTo(1L);
            verify(exceptionHandlerService).escalate(1L, "超时");
        }
    }
}
