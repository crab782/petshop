package com.petshop.service.risk;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.risk.RiskRule;

import java.util.List;
import java.util.Map;

/**
 * 风控规则 Service 接口
 * 负责风控规则管理、模型管理、规则匹配等功能
 *
 * @author Petshop
 * @since 2026-04-26
 */
public interface RiskRuleService extends IService<RiskRule> {

    /**
     * 创建风控规则
     *
     * @param ruleCode      规则编码
     * @param ruleName      规则名称
     * @param ruleType      规则类型
     * @param expression    规则表达式
     * @param action        执行动作
     * @param priority      优先级
     * @param enabled       是否启用
     * @return 是否成功
     */
    boolean createRule(String ruleCode, String ruleName, String ruleType, String expression, String action, int priority, boolean enabled);

    /**
     * 更新规则
     *
     * @param id         规则 ID
     * @param ruleName   规则名称
     * @param expression 规则表达式
     * @param action     执行动作
     * @param priority   优先级
     * @param enabled    是否启用
     * @return 是否成功
     */
    boolean updateRule(Integer id, String ruleName, String expression, String action, int priority, boolean enabled);

    /**
     * 删除规则
     *
     * @param id 规则 ID
     * @return 是否成功
     */
    boolean deleteRule(Integer id);

    /**
     * 获取规则列表
     *
     * @param page     分页参数
     * @param ruleType 规则类型
     * @param enabled  是否启用
     * @return 规则列表
     */
    Page<RiskRule> getRules(Page<RiskRule> page, String ruleType, Boolean enabled);

    /**
     * 启用/禁用规则
     *
     * @param id      规则 ID
     * @param enabled 是否启用
     * @return 是否成功
     */
    boolean toggleRule(Integer id, boolean enabled);

    /**
     * 规则匹配
     * 根据输入数据匹配适用的规则
     *
     * @param context 上下文数据
     * @return 匹配的规则列表
     */
    List<RiskRule> matchRules(Map<String, Object> context);

    /**
     * 执行规则
     *
     * @param ruleId  规则 ID
     * @param context 上下文数据
     * @return 执行结果
     */
    com.petshop.dto.risk.RuleExecutionResult executeRule(Integer ruleId, Map<String, Object> context);

    /**
     * 创建风控模型
     *
     * @param modelCode   模型编码
     * @param modelName   模型名称
     * @param modelType   模型类型
     * @param parameters  模型参数
     * @param threshold   阈值
     * @return 是否成功
     */
    boolean createModel(String modelCode, String modelName, String modelType, String parameters, java.math.BigDecimal threshold);

    /**
     * 更新模型
     *
     * @param id         模型 ID
     * @param modelName  模型名称
     * @param parameters 模型参数
     * @param threshold  阈值
     * @return 是否成功
     */
    boolean updateModel(Integer id, String modelName, String parameters, java.math.BigDecimal threshold);

    /**
     * 获取模型列表
     *
     * @param page      分页参数
     * @param modelType 模型类型
     * @return 模型列表
     */
    Page<?> getModels(Page<?> page, String modelType);

    /**
     * 执行风险评估模型
     *
     * @param modelId 模型 ID
     * @param data    评估数据
     * @return 评估结果
     */
    com.petshop.dto.risk.RiskAssessmentResult assessRisk(Integer modelId, Map<String, Object> data);

    /**
     * 规则版本管理
     *
     * @param ruleId 规则 ID
     * @return 是否成功
     */
    boolean createRuleVersion(Integer ruleId);

    /**
     * 回滚规则版本
     *
     * @param ruleId  规则 ID
     * @param version 版本号
     * @return 是否成功
     */
    boolean rollbackRuleVersion(Integer ruleId, String version);

    /**
     * 规则测试
     * 使用测试数据测试规则
     *
     * @param ruleId     规则 ID
     * @param testData   测试数据
     * @return 测试结果
     */
    com.petshop.dto.risk.RuleTestResult testRule(Integer ruleId, List<Map<String, Object>> testData);

    /**
     * 规则统计分析
     *
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 统计数据
     */
    com.petshop.dto.risk.RuleStatisticsDTO getRuleStatistics(java.time.LocalDateTime startTime, java.time.LocalDateTime endTime);

    /**
     * 导出规则
     *
     * @return JSON 内容
     */
    String exportRules();

    /**
     * 导入规则
     *
     * @param jsonContent JSON 内容
     * @return 成功导入的数量
     */
    int importRules(String jsonContent);

    /**
     * 清除规则缓存
     *
     * @return 是否成功
     */
    boolean clearRuleCache();
}
