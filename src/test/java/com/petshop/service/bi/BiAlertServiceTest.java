package com.petshop.service.bi;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.bi.BiAlertRuleDTO;
import com.petshop.entity.bi.BiAlertLog;
import com.petshop.entity.bi.BiAlertRule;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.bi.BiAlertLogMapper;
import com.petshop.mapper.bi.BiAlertRuleMapper;
import com.petshop.service.bi.impl.BiAlertServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/**
 * BI 告警服务测试
 */
@ExtendWith(MockitoExtension.class)
@DisplayName("BI 告警服务测试")
class BiAlertServiceTest {

    @Mock
    private BiAlertRuleMapper biAlertRuleMapper;

    @Mock
    private BiAlertLogMapper biAlertLogMapper;

    @InjectMocks
    private BiAlertServiceImpl biAlertService;

    private BiAlertRule testRule;
    private BiAlertLog testLog;

    @BeforeEach
    @DisplayName("测试前准备")
    void setUp() {
        testRule = new BiAlertRule();
        testRule.setId(1L);
        testRule.setRuleName("测试告警规则");
        testRule.setMetricCode("sales");
        testRule.setRuleType("threshold");
        testRule.setThreshold(1000.0);
        testRule.setAlertLevel("HIGH");
        testRule.setIsEnabled(true);

        testLog = new BiAlertLog();
        testLog.setId(1L);
        testLog.setRuleId(1L);
        testLog.setAlertLevel("HIGH");
        testLog.setAlertContent("销售额超过阈值");
        testLog.setIsHandled(false);
    }

    @Test
    @DisplayName("获取告警规则列表 - 成功")
    void testGetAlertRules_Success() {
        Page<BiAlertRule> page = new Page<>(1, 10);
        List<BiAlertRule> rules = new ArrayList<>();
        rules.add(testRule);

        Page<BiAlertRule> mockPage = new Page<>(1, 10);
        mockPage.setRecords(rules);
        mockPage.setTotal(1);

        when(biAlertRuleMapper.selectPage(any(Page.class), any()))
                .thenReturn(mockPage);

        Page<BiAlertRule> result = biAlertService.getAlertRules(page, "HIGH", true);

        assertNotNull(result);
        assertEquals(1, result.getTotal());
        assertFalse(result.getRecords().isEmpty());
    }

    @Test
    @DisplayName("创建告警规则 - 成功")
    void testCreateAlertRule_Success() {
        BiAlertRuleDTO dto = new BiAlertRuleDTO();
        dto.setRuleName("新告警规则");
        dto.setMetricCode("orders");
        dto.setRuleType("threshold");
        dto.setThreshold(500.0);

        when(biAlertRuleMapper.selectCount(any())).thenReturn(0L);
        when(biAlertRuleMapper.insert(any())).thenReturn(1);

        BiAlertRule result = biAlertService.createAlertRule(dto);

        assertNotNull(result);
        verify(biAlertRuleMapper).insert(any(BiAlertRule.class));
    }

    @Test
    @DisplayName("创建告警规则 - 名称重复")
    void testCreateAlertRule_DuplicateName() {
        BiAlertRuleDTO dto = new BiAlertRuleDTO();
        dto.setRuleName("重复名称");

        when(biAlertRuleMapper.selectCount(any())).thenReturn(1L);

        assertThrows(BusinessException.class, () -> {
            biAlertService.createAlertRule(dto);
        });
    }

    @Test
    @DisplayName("更新告警规则 - 成功")
    void testUpdateAlertRule_Success() {
        BiAlertRuleDTO dto = new BiAlertRuleDTO();
        dto.setRuleName("更新后的规则");
        dto.setThreshold(2000.0);

        when(biAlertRuleMapper.selectById(1L)).thenReturn(testRule);
        when(biAlertRuleMapper.updateById(any())).thenReturn(1);

        BiAlertRule result = biAlertService.updateAlertRule(1L, dto);

        assertNotNull(result);
        verify(biAlertRuleMapper).updateById(any(BiAlertRule.class));
    }

    @Test
    @DisplayName("更新告警规则 - 不存在")
    void testUpdateAlertRule_NotFound() {
        BiAlertRuleDTO dto = new BiAlertRuleDTO();

        when(biAlertRuleMapper.selectById(999L)).thenReturn(null);

        assertThrows(BusinessException.class, () -> {
            biAlertService.updateAlertRule(999L, dto);
        });
    }

    @Test
    @DisplayName("删除告警规则 - 成功")
    void testDeleteAlertRule_Success() {
        when(biAlertRuleMapper.deleteById(1L)).thenReturn(1);

        biAlertService.deleteAlertRule(1L);

        verify(biAlertRuleMapper).deleteById(1L);
    }

    @Test
    @DisplayName("测试告警规则 - 成功")
    void testTestAlertRule_Success() {
        when(biAlertRuleMapper.selectById(1L)).thenReturn(testRule);

        assertDoesNotThrow(() -> {
            biAlertService.testAlertRule(1L);
        });
    }

    @Test
    @DisplayName("获取告警日志 - 成功")
    void testGetAlertLogs_Success() {
        List<BiAlertLog> logs = new ArrayList<>();
        logs.add(testLog);

        when(biAlertLogMapper.selectList(any())).thenReturn(logs);

        List<BiAlertLog> result = biAlertService.getAlertLogs(
                LocalDateTime.now().minusDays(7),
                LocalDateTime.now(),
                "HIGH",
                false
        );

        assertNotNull(result);
        assertEquals(1, result.size());
    }

    @Test
    @DisplayName("分页获取告警日志 - 成功")
    void testGetAlertLogsPage_Success() {
        Page<BiAlertLog> page = new Page<>(1, 10);
        List<BiAlertLog> logs = new ArrayList<>();
        logs.add(testLog);

        Page<BiAlertLog> mockPage = new Page<>(1, 10);
        mockPage.setRecords(logs);
        mockPage.setTotal(1);

        when(biAlertLogMapper.selectPage(any(Page.class), any()))
                .thenReturn(mockPage);

        Page<BiAlertLog> result = biAlertService.getAlertLogsPage(
                page,
                LocalDateTime.now().minusDays(7),
                LocalDateTime.now(),
                "HIGH",
                false
        );

        assertNotNull(result);
        assertEquals(1, result.getTotal());
    }

    @Test
    @DisplayName("处理告警 - 成功")
    void testHandleAlert_Success() {
        when(biAlertLogMapper.selectById(1L)).thenReturn(testLog);
        when(biAlertLogMapper.updateById(any())).thenReturn(1);

        biAlertService.handleAlert(1L, 1L, "已处理");

        verify(biAlertLogMapper).updateById(any(BiAlertLog.class));
        assertTrue(testLog.getIsHandled());
    }

    @Test
    @DisplayName("触发告警 - 成功")
    void testTriggerAlert_Success() {
        when(biAlertRuleMapper.selectById(1L)).thenReturn(testRule);
        when(biAlertLogMapper.insert(any())).thenReturn(1);

        biAlertService.triggerAlert(1L, "测试告警内容", "{\"data\": \"test\"}");

        verify(biAlertLogMapper).insert(any(BiAlertLog.class));
    }

    @Test
    @DisplayName("检查告警规则 - 成功")
    void testCheckAlertRules_Success() {
        List<BiAlertRule> rules = new ArrayList<>();
        rules.add(testRule);

        when(biAlertRuleMapper.selectList(any())).thenReturn(rules);

        assertDoesNotThrow(() -> {
            biAlertService.checkAlertRules();
        });
    }

    @Test
    @DisplayName("启用告警规则 - 成功")
    void testEnableAlertRule_Success() {
        when(biAlertRuleMapper.selectById(1L)).thenReturn(testRule);
        when(biAlertRuleMapper.updateById(any())).thenReturn(1);

        biAlertService.enableAlertRule(1L);

        verify(biAlertRuleMapper).updateById(any(BiAlertRule.class));
        assertTrue(testRule.getIsEnabled());
    }

    @Test
    @DisplayName("禁用告警规则 - 成功")
    void testDisableAlertRule_Success() {
        when(biAlertRuleMapper.selectById(1L)).thenReturn(testRule);
        when(biAlertRuleMapper.updateById(any())).thenReturn(1);

        biAlertService.disableAlertRule(1L);

        verify(biAlertRuleMapper).updateById(any(BiAlertRule.class));
        assertFalse(testRule.getIsEnabled());
    }

    @Test
    @DisplayName("获取告警统计 - 成功")
    void testGetAlertStatistics_Success() {
        when(biAlertLogMapper.selectCount(any())).thenReturn(100L);

        Map<String, Object> stats = biAlertService.getAlertStatistics();

        assertNotNull(stats);
        assertTrue(stats.containsKey("total"));
        assertTrue(stats.containsKey("byLevel"));
        assertTrue(stats.containsKey("handledCount"));
    }

    @Test
    @DisplayName("发送告警通知 - 成功")
    void testSendAlertNotification_Success() {
        when(biAlertLogMapper.selectById(1L)).thenReturn(testLog);

        assertDoesNotThrow(() -> {
            biAlertService.sendAlertNotification(testLog);
        });
    }

    @Test
    @DisplayName("批量删除告警日志 - 成功")
    void testBatchDeleteAlertLogs_Success() {
        List<Long> ids = Arrays.asList(1L, 2L, 3L);

        biAlertService.batchDeleteAlertLogs(ids);

        verify(biAlertLogMapper).deleteBatchIds(ids);
    }

    @Test
    @DisplayName("标记所有告警为已处理 - 成功")
    void testMarkAllAsHandled_Success() {
        when(biAlertLogMapper.update(any(), any())).thenReturn(1);

        int updated = biAlertService.markAllAsHandled(1L, "批量处理");

        assertEquals(1, updated);
        verify(biAlertLogMapper).update(any(), any());
    }

    @Test
    @DisplayName("获取未处理告警 - 成功")
    void testGetUnhandledAlerts_Success() {
        List<BiAlertLog> logs = new ArrayList<>();
        logs.add(testLog);

        when(biAlertLogMapper.selectList(any())).thenReturn(logs);

        List<BiAlertLog> result = biAlertService.getUnhandledAlerts();

        assertNotNull(result);
        assertFalse(result.isEmpty());
    }
}
