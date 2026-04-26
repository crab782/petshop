package com.petshop.service.risk;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.BaseTest;
import com.petshop.dto.risk.*;
import com.petshop.entity.risk.RiskRule;
import com.petshop.service.impl.risk.RiskRuleServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.mock.mockito.MockBean;
import com.petshop.mapper.risk.RiskRuleMapper;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/**
 * 风控规则 Service 单元测试
 *
 * @author Petshop
 * @since 2026-04-26
 */
@DisplayName("风控规则 Service 测试")
class RiskRuleServiceTest extends BaseTest {

    @Autowired
    private RiskRuleServiceImpl riskRuleService;

    @MockBean
    private RiskRuleMapper riskRuleMapper;

    private String testRuleCode;
    private String testRuleName;
    private String testRuleType;
    private String testExpression;
    private String testAction;
    private Integer testPriority;

    @BeforeEach
    void setUp() {
        testRuleCode = "RULE_" + System.currentTimeMillis();
        testRuleName = "测试规则";
        testRuleType = "transaction";
        testExpression = "amount > 1000";
        testAction = "block";
        testPriority = 1;
    }

    @Test
    @DisplayName("创建风控规则")
    void testCreateRule() {
        // Given
        when(riskRuleMapper.selectCount(any())).thenReturn(0L);
        when(riskRuleMapper.insert(any())).thenReturn(1);

        // When
        boolean result = riskRuleService.createRule(
                testRuleCode, testRuleName, testRuleType, testExpression, testAction, testPriority, true);

        // Then
        assertTrue(result);
        verify(riskRuleMapper, times(1)).insert(any());
    }

    @Test
    @DisplayName("创建风控规则 - 规则编码已存在")
    void testCreateRule_DuplicateCode() {
        // Given
        when(riskRuleMapper.selectCount(any())).thenReturn(1L);

        // When & Then
        assertThrows(Exception.class, () -> {
            riskRuleService.createRule(
                    testRuleCode, testRuleName, testRuleType, testExpression, testAction, testPriority, true);
        });
    }

    @Test
    @DisplayName("更新风控规则")
    void testUpdateRule() {
        // Given
        Integer ruleId = 1;
        String newRuleName = "更新后的规则名称";
        String newExpression = "amount > 2000";
        int newPriority = 2;
        boolean enabled = false;

        RiskRule rule = new RiskRule();
        rule.setId(ruleId);
        rule.setRuleCode(testRuleCode);

        when(riskRuleMapper.selectById(ruleId)).thenReturn(rule);
        when(riskRuleMapper.updateById(any())).thenReturn(1);

        // When
        boolean result = riskRuleService.updateRule(
                ruleId, newRuleName, newExpression, testAction, newPriority, enabled);

        // Then
        assertTrue(result);
        verify(riskRuleMapper, times(1)).updateById(any());
    }

    @Test
    @DisplayName("更新风控规则 - 规则不存在")
    void testUpdateRule_NotFound() {
        // Given
        Integer ruleId = 999;
        when(riskRuleMapper.selectById(ruleId)).thenReturn(null);

        // When & Then
        assertThrows(Exception.class, () -> {
            riskRuleService.updateRule(ruleId, testRuleName, testExpression, testAction, testPriority, true);
        });
    }

    @Test
    @DisplayName("删除风控规则")
    void testDeleteRule() {
        // Given
        Integer ruleId = 1;
        RiskRule rule = new RiskRule();
        rule.setId(ruleId);
        rule.setRuleCode(testRuleCode);

        when(riskRuleMapper.selectById(ruleId)).thenReturn(rule);
        when(riskRuleMapper.deleteById(ruleId)).thenReturn(1);

        // When
        boolean result = riskRuleService.deleteRule(ruleId);

        // Then
        assertTrue(result);
        verify(riskRuleMapper, times(1)).deleteById(ruleId);
    }

    @Test
    @DisplayName("删除风控规则 - 规则不存在")
    void testDeleteRule_NotFound() {
        // Given
        Integer ruleId = 999;
        when(riskRuleMapper.selectById(ruleId)).thenReturn(null);

        // When & Then
        assertThrows(Exception.class, () -> {
            riskRuleService.deleteRule(ruleId);
        });
    }

    @Test
    @DisplayName("获取风控规则列表")
    void testGetRules() {
        // Given
        Page<RiskRule> mockPage = new Page<>(1, 10);
        when(riskRuleMapper.selectPage(any(), any())).thenReturn(mockPage);

        // When
        Page<RiskRule> result = riskRuleService.getRules(new Page<>(1, 10), testRuleType, true);

        // Then
        assertNotNull(result);
        verify(riskRuleMapper, times(1)).selectPage(any(), any());
    }

    @Test
    @DisplayName("切换规则状态 - 启用")
    void testToggleRule_Enable() {
        // Given
        Integer ruleId = 1;
        RiskRule rule = new RiskRule();
        rule.setId(ruleId);
        rule.setRuleCode(testRuleCode);
        rule.setEnabled(false);

        when(riskRuleMapper.selectById(ruleId)).thenReturn(rule);
        when(riskRuleMapper.updateById(any())).thenReturn(1);

        // When
        boolean result = riskRuleService.toggleRule(ruleId, true);

        // Then
        assertTrue(result);
        verify(riskRuleMapper, times(1)).updateById(any());
    }

    @Test
    @DisplayName("切换规则状态 - 禁用")
    void testToggleRule_Disable() {
        // Given
        Integer ruleId = 1;
        RiskRule rule = new RiskRule();
        rule.setId(ruleId);
        rule.setRuleCode(testRuleCode);
        rule.setEnabled(true);

        when(riskRuleMapper.selectById(ruleId)).thenReturn(rule);
        when(riskRuleMapper.updateById(any())).thenReturn(1);

        // When
        boolean result = riskRuleService.toggleRule(ruleId, false);

        // Then
        assertTrue(result);
    }

    @Test
    @DisplayName("匹配规则")
    void testMatchRules() {
        // Given
        Map<String, Object> context = Map.of(
                "userId", 1,
                "amount", new BigDecimal("1500"),
                "merchantId", 2
        );

        RiskRule rule = new RiskRule();
        rule.setId(1);
        rule.setRuleCode(testRuleCode);
        rule.setEnabled(true);
        rule.setPriority(1);

        // When
        List<RiskRule> result = riskRuleService.matchRules(context);

        // Then
        assertNotNull(result);
    }

    @Test
    @DisplayName("执行规则")
    void testExecuteRule() {
        // Given
        Integer ruleId = 1;
        Map<String, Object> context = Map.of(
                "userId", 1,
                "amount", new BigDecimal("1500")
        );

        RiskRule rule = new RiskRule();
        rule.setId(ruleId);
        rule.setRuleCode(testRuleCode);
        rule.setAction("block");

        when(riskRuleMapper.selectById(ruleId)).thenReturn(rule);

        // When
        RuleExecutionResult result = riskRuleService.executeRule(ruleId, context);

        // Then
        assertNotNull(result);
        assertEquals(ruleId, result.getRuleId());
        assertEquals(testRuleCode, result.getRuleCode());
    }

    @Test
    @DisplayName("执行规则 - 规则不存在")
    void testExecuteRule_NotFound() {
        // Given
        Integer ruleId = 999;
        when(riskRuleMapper.selectById(ruleId)).thenReturn(null);

        // When & Then
        assertThrows(Exception.class, () -> {
            riskRuleService.executeRule(ruleId, Map.of());
        });
    }

    @Test
    @DisplayName("创建风控模型")
    void testCreateModel() {
        // Given
        String modelCode = "MODEL_001";
        String modelName = "交易风险模型";
        String modelType = "transaction";
        String parameters = "{\"threshold\": 0.8}";
        BigDecimal threshold = new BigDecimal("0.8");

        // When
        boolean result = riskRuleService.createModel(
                modelCode, modelName, modelType, parameters, threshold);

        // Then
        assertTrue(result);
    }

    @Test
    @DisplayName("更新风控模型")
    void testUpdateModel() {
        // Given
        Integer modelId = 1;
        String modelName = "更新后的模型名称";
        String parameters = "{\"threshold\": 0.9}";
        BigDecimal threshold = new BigDecimal("0.9");

        // When
        boolean result = riskRuleService.updateModel(modelId, modelName, parameters, threshold);

        // Then
        assertTrue(result);
    }

    @Test
    @DisplayName("获取风控模型列表")
    void testGetModels() {
        // Given
        Page<?> mockPage = new Page<>(1, 10);

        // When
        Page<?> result = riskRuleService.getModels(mockPage, testRuleType);

        // Then
        assertNotNull(result);
    }

    @Test
    @DisplayName("执行风险评估")
    void testAssessRisk() {
        // Given
        Integer modelId = 1;
        Map<String, Object> data = Map.of(
                "userId", 1,
                "amount", new BigDecimal("1500"),
                "transactionCount", 5
        );

        // When
        RiskAssessmentResult result = riskRuleService.assessRisk(modelId, data);

        // Then
        assertNotNull(result);
        assertEquals(modelId, result.getModelId());
        assertNotNull(result.getRiskScore());
        assertNotNull(result.getRiskLevel());
    }

    @Test
    @DisplayName("创建规则版本")
    void testCreateRuleVersion() {
        // Given
        Integer ruleId = 1;

        // When
        boolean result = riskRuleService.createRuleVersion(ruleId);

        // Then
        assertTrue(result);
    }

    @Test
    @DisplayName("回滚规则版本")
    void testRollbackRuleVersion() {
        // Given
        Integer ruleId = 1;
        String version = "1.0.0";

        // When
        boolean result = riskRuleService.rollbackRuleVersion(ruleId, version);

        // Then
        assertTrue(result);
    }

    @Test
    @DisplayName("测试规则")
    void testTestRule() {
        // Given
        Integer ruleId = 1;
        List<Map<String, Object>> testData = List.of(
                Map.of("userId", 1, "amount", new BigDecimal("1500")),
                Map.of("userId", 2, "amount", new BigDecimal("500")),
                Map.of("userId", 3, "amount", new BigDecimal("2000"))
        );

        RiskRule rule = new RiskRule();
        rule.setId(ruleId);
        rule.setRuleCode(testRuleCode);
        rule.setAction("block");

        when(riskRuleMapper.selectById(ruleId)).thenReturn(rule);

        // When
        RuleTestResult result = riskRuleService.testRule(ruleId, testData);

        // Then
        assertNotNull(result);
        assertEquals(ruleId, result.getRuleId());
        assertEquals(testData.size(), result.getTotalTests());
        assertNotNull(result.getMatchRate());
    }

    @Test
    @DisplayName("获取规则统计")
    void testGetRuleStatistics() {
        // Given
        LocalDateTime startTime = LocalDateTime.now().minusDays(30);
        LocalDateTime endTime = LocalDateTime.now();

        when(riskRuleMapper.selectList(any())).thenReturn(List.of(
                createTestRule(1, true),
                createTestRule(2, false)
        ));

        // When
        RuleStatisticsDTO result = riskRuleService.getRuleStatistics(startTime, endTime);

        // Then
        assertNotNull(result);
        assertNotNull(result.getTotalRules());
    }

    @Test
    @DisplayName("导出规则")
    void testExportRules() {
        // Given
        when(riskRuleMapper.selectList(any())).thenReturn(List.of(
                createTestRule(1, true),
                createTestRule(2, false)
        ));

        // When
        String result = riskRuleService.exportRules();

        // Then
        assertNotNull(result);
    }

    @Test
    @DisplayName("导入规则")
    void testImportRules() {
        // Given
        String jsonContent = """
                [
                    {
                        "ruleCode": "IMPORT_RULE_1",
                        "ruleName": "导入规则 1",
                        "ruleType": "transaction",
                        "expression": "amount > 1000",
                        "action": "block",
                        "priority": 1,
                        "enabled": true
                    },
                    {
                        "ruleCode": "IMPORT_RULE_2",
                        "ruleName": "导入规则 2",
                        "ruleType": "content",
                        "expression": "length > 100",
                        "action": "review",
                        "priority": 2,
                        "enabled": false
                    }
                ]
                """;

        when(riskRuleMapper.selectCount(any())).thenReturn(0L);
        when(riskRuleMapper.insert(any())).thenReturn(1);

        // When
        int result = riskRuleService.importRules(jsonContent);

        // Then
        assertTrue(result > 0);
        verify(riskRuleMapper, times(2)).insert(any());
    }

    @Test
    @DisplayName("导入规则 - 重复规则")
    void testImportRules_Duplicate() {
        // Given
        String jsonContent = """
                [
                    {
                        "ruleCode": "EXISTING_RULE",
                        "ruleName": "已存在的规则",
                        "ruleType": "transaction",
                        "expression": "amount > 1000",
                        "action": "block",
                        "priority": 1,
                        "enabled": true
                    }
                ]
                """;

        when(riskRuleMapper.selectCount(any())).thenReturn(1L);

        // When
        int result = riskRuleService.importRules(jsonContent);

        // Then
        assertEquals(0, result);
    }

    @Test
    @DisplayName("清除规则缓存")
    void testClearRuleCache() {
        // When
        boolean result = riskRuleService.clearRuleCache();

        // Then
        assertTrue(result);
    }

    // ==================== 辅助方法 ====================

    private RiskRule createTestRule(Integer id, boolean enabled) {
        RiskRule rule = new RiskRule();
        rule.setId(id);
        rule.setRuleCode("RULE_" + id);
        rule.setRuleName("测试规则" + id);
        rule.setRuleType(testRuleType);
        rule.setExpression("amount > " + (id * 1000));
        rule.setAction(testAction);
        rule.setPriority(id);
        rule.setEnabled(enabled);
        rule.setVersion("1.0.0");
        return rule;
    }
}
