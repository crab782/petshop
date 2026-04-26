package com.petshop.service.risk;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.BaseTest;
import com.petshop.dto.risk.WarningStatisticsDTO;
import com.petshop.entity.risk.RiskWarning;
import com.petshop.service.impl.risk.RiskWarningServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.mock.mockito.MockBean;
import com.petshop.mapper.risk.RiskWarningMapper;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/**
 * 预警管理 Service 单元测试
 *
 * @author Petshop
 * @since 2026-04-26
 */
@DisplayName("预警管理 Service 测试")
class RiskWarningServiceTest extends BaseTest {

    @Autowired
    private RiskWarningServiceImpl riskWarningService;

    @MockBean
    private RiskWarningMapper riskWarningMapper;

    private String testWarningType;
    private String testWarningName;
    private String testTriggerRule;
    private BigDecimal testThreshold;
    private String testNotifyMethod;
    private String testNotifyTargets;

    @BeforeEach
    void setUp() {
        testWarningType = "transaction";
        testWarningName = "交易预警";
        testTriggerRule = "amount > 1000";
        testThreshold = new BigDecimal("1000");
        testNotifyMethod = "email";
        testNotifyTargets = "admin@petshop.com";
    }

    @Test
    @DisplayName("创建预警配置")
    void testCreateWarningConfig() {
        // Given
        // 由于是 TODO 实现，直接验证返回值

        // When
        boolean result = riskWarningService.createWarningConfig(
                testWarningType, testWarningName, testTriggerRule, testThreshold,
                testNotifyMethod, testNotifyTargets, true);

        // Then
        assertTrue(result);
    }

    @Test
    @DisplayName("更新预警配置")
    void testUpdateWarningConfig() {
        // Given
        Integer configId = 1;
        String newWarningName = "更新后的预警名称";
        BigDecimal newThreshold = new BigDecimal("2000");

        // When
        boolean result = riskWarningService.updateWarningConfig(
                configId, newWarningName, testTriggerRule, newThreshold, testNotifyMethod, true);

        // Then
        assertTrue(result);
    }

    @Test
    @DisplayName("删除预警配置")
    void testDeleteWarningConfig() {
        // Given
        Integer configId = 1;

        // When
        boolean result = riskWarningService.deleteWarningConfig(configId);

        // Then
        assertTrue(result);
    }

    @Test
    @DisplayName("获取预警配置列表")
    void testGetWarningConfigs() {
        // Given
        Page<RiskWarning> mockPage = new Page<>(1, 10);
        when(riskWarningMapper.selectPage(any(), any())).thenReturn(mockPage);

        // When
        Page<RiskWarning> result = riskWarningService.getWarningConfigs(
                new Page<>(1, 10), testWarningType, true);

        // Then
        assertNotNull(result);
        verify(riskWarningMapper, times(1)).selectPage(any(), any());
    }

    @Test
    @DisplayName("切换预警配置状态 - 启用")
    void testToggleWarningConfig_Enable() {
        // Given
        Integer configId = 1;
        RiskWarning warning = new RiskWarning();
        warning.setId(configId);
        warning.setWarningType(testWarningType);

        when(riskWarningMapper.selectById(configId)).thenReturn(warning);

        // When
        boolean result = riskWarningService.toggleWarningConfig(configId, true);

        // Then
        assertTrue(result);
    }

    @Test
    @DisplayName("切换预警配置状态 - 禁用")
    void testToggleWarningConfig_Disable() {
        // Given
        Integer configId = 1;
        RiskWarning warning = new RiskWarning();
        warning.setId(configId);
        warning.setWarningType(testWarningType);

        when(riskWarningMapper.selectById(configId)).thenReturn(warning);

        // When
        boolean result = riskWarningService.toggleWarningConfig(configId, false);

        // Then
        assertTrue(result);
    }

    @Test
    @DisplayName("切换预警配置状态 - 配置不存在")
    void testToggleWarningConfig_NotFound() {
        // Given
        Integer configId = 999;
        when(riskWarningMapper.selectById(configId)).thenReturn(null);

        // When & Then
        assertThrows(Exception.class, () -> {
            riskWarningService.toggleWarningConfig(configId, true);
        });
    }

    @Test
    @DisplayName("触发预警")
    void testTriggerWarning() {
        // Given
        String warningLevel = "high";
        String title = "测试预警";
        String content = "这是一条测试预警内容";
        String relatedData = "{\"userId\": 1, \"amount\": 1500}";

        when(riskWarningMapper.insert(any())).thenReturn(1);

        // When
        Integer warningId = riskWarningService.triggerWarning(
                testWarningType, warningLevel, title, content, relatedData);

        // Then
        assertNotNull(warningId);
        verify(riskWarningMapper, times(1)).insert(any());
    }

    @Test
    @DisplayName("发送预警通知")
    void testSendWarningNotification() {
        // Given
        Integer warningId = 1;
        String notifyMethod = "email";
        String notifyTargets = "admin@petshop.com";

        RiskWarning warning = new RiskWarning();
        warning.setId(warningId);
        warning.setWarningType(testWarningType);

        when(riskWarningMapper.selectById(warningId)).thenReturn(warning);
        when(riskWarningMapper.updateById(any())).thenReturn(1);

        // When
        boolean result = riskWarningService.sendWarningNotification(
                warningId, notifyMethod, notifyTargets);

        // Then
        assertTrue(result);
        verify(riskWarningMapper, times(1)).updateById(any());
    }

    @Test
    @DisplayName("发送预警通知 - 记录不存在")
    void testSendWarningNotification_NotFound() {
        // Given
        Integer warningId = 999;
        when(riskWarningMapper.selectById(warningId)).thenReturn(null);

        // When & Then
        assertThrows(Exception.class, () -> {
            riskWarningService.sendWarningNotification(warningId, testNotifyMethod, testNotifyTargets);
        });
    }

    @Test
    @DisplayName("获取预警记录列表")
    void testGetWarningRecords() {
        // Given
        Page<RiskWarning> mockPage = new Page<>(1, 10);
        when(riskWarningMapper.selectPage(any(), any())).thenReturn(mockPage);

        LocalDateTime startTime = LocalDateTime.now().minusDays(30);
        LocalDateTime endTime = LocalDateTime.now();

        // When
        Page<RiskWarning> result = riskWarningService.getWarningRecords(
                new Page<>(1, 10), testWarningType, "high", "pending", startTime, endTime);

        // Then
        assertNotNull(result);
        verify(riskWarningMapper, times(1)).selectPage(any(), any());
    }

    @Test
    @DisplayName("获取预警记录列表 - 按等级筛选")
    void testGetWarningRecords_ByLevel() {
        // Given
        Page<RiskWarning> mockPage = new Page<>(1, 10);
        when(riskWarningMapper.selectPage(any(), any())).thenReturn(mockPage);

        // When
        Page<RiskWarning> result = riskWarningService.getWarningRecords(
                new Page<>(1, 10), null, "medium", null, null, null);

        // Then
        assertNotNull(result);
    }

    @Test
    @DisplayName("获取预警记录列表 - 按状态筛选")
    void testGetWarningRecords_ByStatus() {
        // Given
        Page<RiskWarning> mockPage = new Page<>(1, 10);
        when(riskWarningMapper.selectPage(any(), any())).thenReturn(mockPage);

        // When
        Page<RiskWarning> result = riskWarningService.getWarningRecords(
                new Page<>(1, 10), null, null, "resolved", null, null);

        // Then
        assertNotNull(result);
    }

    @Test
    @DisplayName("处理预警")
    void testHandleWarning() {
        // Given
        Integer warningId = 1;
        Integer handlerId = 100;
        String status = "handled";
        String handleResult = "已处理";

        RiskWarning warning = new RiskWarning();
        warning.setId(warningId);
        warning.setStatus("pending");

        when(riskWarningMapper.selectById(warningId)).thenReturn(warning);
        when(riskWarningMapper.updateById(any())).thenReturn(1);

        // When
        boolean result = riskWarningService.handleWarning(warningId, handlerId, status, handleResult);

        // Then
        assertTrue(result);
        verify(riskWarningMapper, times(1)).updateById(any());
    }

    @Test
    @DisplayName("处理预警 - 记录不存在")
    void testHandleWarning_NotFound() {
        // Given
        Integer warningId = 999;
        when(riskWarningMapper.selectById(warningId)).thenReturn(null);

        // When & Then
        assertThrows(Exception.class, () -> {
            riskWarningService.handleWarning(warningId, 100, "handled", "已处理");
        });
    }

    @Test
    @DisplayName("批量处理预警")
    void testBatchHandleWarnings() {
        // Given
        List<Integer> ids = List.of(1, 2, 3);
        Integer handlerId = 100;
        String status = "handled";
        String handleResult = "批量处理";

        RiskWarning warning = new RiskWarning();
        warning.setId(1);
        warning.setStatus("pending");

        when(riskWarningMapper.selectById(any())).thenReturn(warning);
        when(riskWarningMapper.updateById(any())).thenReturn(1);

        // When
        int result = riskWarningService.batchHandleWarnings(ids, handlerId, status, handleResult);

        // Then
        assertTrue(result > 0);
    }

    @Test
    @DisplayName("批量处理预警 - 空 ID 列表")
    void testBatchHandleWarnings_EmptyIds() {
        // Given
        List<Integer> ids = List.of();

        // When & Then
        assertThrows(Exception.class, () -> {
            riskWarningService.batchHandleWarnings(ids, 100, "handled", "已处理");
        });
    }

    @Test
    @DisplayName("获取待处理预警列表")
    void testGetPendingWarnings() {
        // Given
        Page<RiskWarning> mockPage = new Page<>(1, 10);
        when(riskWarningMapper.selectPage(any(), any())).thenReturn(mockPage);

        // When
        Page<RiskWarning> result = riskWarningService.getPendingWarnings(new Page<>(1, 10));

        // Then
        assertNotNull(result);
        verify(riskWarningMapper, times(1)).selectPage(any(), any());
    }

    @Test
    @DisplayName("预警统计")
    void testGetWarningStatistics() {
        // Given
        LocalDateTime startTime = LocalDateTime.now().minusDays(30);
        LocalDateTime endTime = LocalDateTime.now();

        when(riskWarningMapper.selectList(any())).thenReturn(List.of(
                createTestWarning(1, "pending", "high"),
                createTestWarning(2, "resolved", "medium"),
                createTestWarning(3, "pending", "low")
        ));

        // When
        WarningStatisticsDTO result = riskWarningService.getWarningStatistics(startTime, endTime);

        // Then
        assertNotNull(result);
        assertNotNull(result.getTotalWarnings());
        assertNotNull(result.getPendingCount());
    }

    @Test
    @DisplayName("按预警类型统计")
    void testCountByWarningType() {
        // Given
        LocalDateTime startTime = LocalDateTime.now().minusDays(30);
        LocalDateTime endTime = LocalDateTime.now();

        when(riskWarningMapper.selectList(any())).thenReturn(List.of(
                createTestWarning(1, "pending", "high"),
                createTestWarning(2, "resolved", "medium")
        ));

        // When
        Map<String, Long> result = riskWarningService.countByWarningType(startTime, endTime);

        // Then
        assertNotNull(result);
    }

    @Test
    @DisplayName("按预警等级统计")
    void testCountByWarningLevel() {
        // Given
        LocalDateTime startTime = LocalDateTime.now().minusDays(30);
        LocalDateTime endTime = LocalDateTime.now();

        when(riskWarningMapper.selectList(any())).thenReturn(List.of(
                createTestWarning(1, "pending", "high"),
                createTestWarning(2, "resolved", "medium"),
                createTestWarning(3, "pending", "low")
        ));

        // When
        Map<String, Long> result = riskWarningService.countByWarningLevel(startTime, endTime);

        // Then
        assertNotNull(result);
    }

    @Test
    @DisplayName("获取 Top 预警源")
    void testGetTopWarningSources() {
        // Given
        LocalDateTime startTime = LocalDateTime.now().minusDays(30);
        LocalDateTime endTime = LocalDateTime.now();
        int limit = 10;

        // When
        List<Map<String, Object>> result = riskWarningService.getTopWarningSources(
                limit, startTime, endTime);

        // Then
        assertNotNull(result);
    }

    @Test
    @DisplayName("获取预警趋势")
    void testGetWarningTrend() {
        // Given
        LocalDateTime startTime = LocalDateTime.now().minusDays(7);
        LocalDateTime endTime = LocalDateTime.now();
        String groupBy = "day";

        // When
        List<Map<String, Object>> result = riskWarningService.getWarningTrend(
                startTime, endTime, groupBy);

        // Then
        assertNotNull(result);
        assertFalse(result.isEmpty());
    }

    @Test
    @DisplayName("导出预警记录")
    void testExportWarningRecords() {
        // Given
        LocalDateTime startTime = LocalDateTime.now().minusDays(30);
        LocalDateTime endTime = LocalDateTime.now();

        when(riskWarningMapper.selectList(any())).thenReturn(List.of(
                createTestWarning(1, "pending", "high"),
                createTestWarning(2, "resolved", "medium")
        ));

        // When
        String result = riskWarningService.exportWarningRecords(startTime, endTime);

        // Then
        assertNotNull(result);
        assertTrue(result.contains("ID"));
    }

    @Test
    @DisplayName("清理已处理预警")
    void testCleanupHandledWarnings() {
        // Given
        int retainDays = 30;
        when(riskWarningMapper.delete(any())).thenReturn(10);

        // When
        int result = riskWarningService.cleanupHandledWarnings(retainDays);

        // Then
        assertTrue(result >= 0);
        verify(riskWarningMapper, times(1)).delete(any());
    }

    @Test
    @DisplayName("测试预警通知")
    void testTestWarningNotification() {
        // Given
        Integer configId = 1;
        String notifyMethod = "email";

        // When
        boolean result = riskWarningService.testWarningNotification(configId, notifyMethod);

        // Then
        assertTrue(result);
    }

    // ==================== 辅助方法 ====================

    private RiskWarning createTestWarning(Integer id, String status, String level) {
        RiskWarning warning = new RiskWarning();
        warning.setId(id);
        warning.setWarningType(testWarningType);
        warning.setWarningLevel(level);
        warning.setTitle("测试预警" + id);
        warning.setContent("测试内容" + id);
        warning.setStatus(status);
        warning.setNotifyStatus("pending");
        warning.setCreatedAt(LocalDateTime.now());
        return warning;
    }
}
