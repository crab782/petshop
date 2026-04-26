package com.petshop.service.risk;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.risk.RiskWarning;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 预警管理 Service 接口
 * 负责预警配置、预警记录、预警通知等功能
 *
 * @author Petshop
 * @since 2026-04-26
 */
public interface RiskWarningService extends IService<RiskWarning> {

    /**
     * 创建预警配置
     *
     * @param warningType   预警类型
     * @param warningName   预警名称
     * @param triggerRule   触发规则
     * @param threshold     阈值
     * @param notifyMethod  通知方式
     * @param notifyTargets 通知对象
     * @param enabled       是否启用
     * @return 是否成功
     */
    boolean createWarningConfig(String warningType, String warningName, String triggerRule, java.math.BigDecimal threshold, String notifyMethod, String notifyTargets, boolean enabled);

    /**
     * 更新预警配置
     *
     * @param id            配置 ID
     * @param warningName   预警名称
     * @param triggerRule   触发规则
     * @param threshold     阈值
     * @param notifyMethod  通知方式
     * @param enabled       是否启用
     * @return 是否成功
     */
    boolean updateWarningConfig(Integer id, String warningName, String triggerRule, java.math.BigDecimal threshold, String notifyMethod, boolean enabled);

    /**
     * 删除预警配置
     *
     * @param id 配置 ID
     * @return 是否成功
     */
    boolean deleteWarningConfig(Integer id);

    /**
     * 获取预警配置列表
     *
     * @param page        分页参数
     * @param warningType 预警类型
     * @param enabled     是否启用
     * @return 预警配置列表
     */
    Page<RiskWarning> getWarningConfigs(Page<RiskWarning> page, String warningType, Boolean enabled);

    /**
     * 启用/禁用预警配置
     *
     * @param id      配置 ID
     * @param enabled 是否启用
     * @return 是否成功
     */
    boolean toggleWarningConfig(Integer id, boolean enabled);

    /**
     * 触发预警
     *
     * @param warningType   预警类型
     * @param warningLevel  预警等级
     * @param title         预警标题
     * @param content       预警内容
     * @param relatedData   相关数据
     * @return 预警记录 ID
     */
    Integer triggerWarning(String warningType, String warningLevel, String title, String content, String relatedData);

    /**
     * 发送预警通知
     *
     * @param warningId     预警 ID
     * @param notifyMethod  通知方式
     * @param notifyTargets 通知对象
     * @return 是否成功
     */
    boolean sendWarningNotification(Integer warningId, String notifyMethod, String notifyTargets);

    /**
     * 获取预警记录列表
     *
     * @param page        分页参数
     * @param warningType 预警类型
     * @param level       预警等级
     * @param status      状态
     * @param startTime   开始时间
     * @param endTime     结束时间
     * @return 预警记录列表
     */
    Page<RiskWarning> getWarningRecords(Page<RiskWarning> page, String warningType, String level, String status, LocalDateTime startTime, LocalDateTime endTime);

    /**
     * 处理预警
     *
     * @param warningId   预警 ID
     * @param handlerId   处理人 ID
     * @param status      状态
     * @param handleResult 处理结果
     * @return 是否成功
     */
    boolean handleWarning(Integer warningId, Integer handlerId, String status, String handleResult);

    /**
     * 批量处理预警
     *
     * @param ids         预警 ID 列表
     * @param handlerId   处理人 ID
     * @param status      状态
     * @param handleResult 处理结果
     * @return 成功处理的数量
     */
    int batchHandleWarnings(List<Integer> ids, Integer handlerId, String status, String handleResult);

    /**
     * 获取待处理预警列表
     *
     * @param page 分页参数
     * @return 待处理预警列表
     */
    Page<RiskWarning> getPendingWarnings(Page<RiskWarning> page);

    /**
     * 预警统计
     *
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 统计数据
     */
    com.petshop.dto.risk.WarningStatisticsDTO getWarningStatistics(LocalDateTime startTime, LocalDateTime endTime);

    /**
     * 按预警类型统计
     *
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 各类型预警数量
     */
    Map<String, Long> countByWarningType(LocalDateTime startTime, LocalDateTime endTime);

    /**
     * 按预警等级统计
     *
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 各等级预警数量
     */
    Map<String, Long> countByWarningLevel(LocalDateTime startTime, LocalDateTime endTime);

    /**
     * Top 预警源统计
     *
     * @param limit     返回数量
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 预警源统计
     */
    List<Map<String, Object>> getTopWarningSources(int limit, LocalDateTime startTime, LocalDateTime endTime);

    /**
     * 预警趋势分析
     *
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @param groupBy   分组方式（day/week/month）
     * @return 趋势数据
     */
    List<Map<String, Object>> getWarningTrend(LocalDateTime startTime, LocalDateTime endTime, String groupBy);

    /**
     * 导出预警记录
     *
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return CSV 内容
     */
    String exportWarningRecords(LocalDateTime startTime, LocalDateTime endTime);

    /**
     * 清理已处理预警
     *
     * @param retainDays 保留天数
     * @return 清理的预警数量
     */
    int cleanupHandledWarnings(int retainDays);

    /**
     * 测试预警通知
     *
     * @param configId    配置 ID
     * @param notifyMethod 通知方式
     * @return 是否成功
     */
    boolean testWarningNotification(Integer configId, String notifyMethod);
}
