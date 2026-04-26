package com.petshop.service.risk;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.risk.DataAccessLogDTO;
import com.petshop.dto.risk.DataAnomalyDTO;
import com.petshop.entity.risk.RiskDataAccessLog;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 数据风控 Service 接口
 * 负责数据访问监控、异常检测、导出审计等功能
 *
 * @author Petshop
 * @since 2026-04-26
 */
public interface RiskDataService extends IService<RiskDataAccessLog> {

    /**
     * 记录数据访问日志
     *
     * @param userId     用户 ID
     * @param entityType 实体类型
     * @param entityId   实体 ID
     * @param action     操作类型
     * @param dataType   数据类型
     * @param ipAddress  IP 地址
     * @return 是否成功
     */
    boolean logDataAccess(Integer userId, String entityType, Integer entityId, String action, String dataType, String ipAddress);

    /**
     * 批量记录数据访问日志
     *
     * @param logs 访问日志列表
     * @return 成功记录的数量
     */
    int batchLogDataAccess(List<RiskDataAccessLog> logs);

    /**
     * 获取数据访问日志
     *
     * @param page      分页参数
     * @param userId    用户 ID
     * @param action    操作类型
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 访问日志列表
     */
    Page<RiskDataAccessLog> getDataAccessLogs(Page<RiskDataAccessLog> page, Integer userId, String action, LocalDateTime startTime, LocalDateTime endTime);

    /**
     * 数据异常检测
     * 检测数据访问是否存在异常
     *
     * @param userId 用户 ID
     * @return 异常检测结果
     */
    DataAnomalyDTO detectDataAnomaly(Integer userId);

    /**
     * 记录数据异常
     *
     * @param anomalyType       异常类型
     * @param dataType          数据类型
     * @param entityId          实体 ID
     * @param description       异常描述
     * @param baselineValue     基准值
     * @param actualValue       实际值
     * @return 异常记录 ID
     */
    Integer recordDataAnomaly(String anomalyType, String dataType, Integer entityId, String description, java.math.BigDecimal baselineValue, java.math.BigDecimal actualValue);

    /**
     * 获取数据异常列表
     *
     * @param page       分页参数
     * @param anomalyType 异常类型
     * @param status     状态
     * @return 数据异常列表
     */
    Page<?> getDataAnomalies(Page<?> page, String anomalyType, String status);

    /**
     * 处理数据异常
     *
     * @param id        异常记录 ID
     * @param handlerId 处理人 ID
     * @param status    状态
     * @return 是否成功
     */
    boolean handleDataAnomaly(Integer id, Integer handlerId, String status);

    /**
     * 数据导出审计
     * 记录数据导出操作
     *
     * @param userId     用户 ID
     * @param dataType   数据类型
     * @param recordCount 记录数量
     * @param ipAddress  IP 地址
     * @return 是否成功
     */
    boolean auditDataExport(Integer userId, String dataType, int recordCount, String ipAddress);

    /**
     * 获取数据导出审计记录
     *
     * @param page      分页参数
     * @param userId    用户 ID
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 导出审计记录列表
     */
    Page<?> getDataExportAudits(Page<?> page, Integer userId, LocalDateTime startTime, LocalDateTime endTime);

    /**
     * 数据合规检查
     * 检查数据使用是否符合合规要求
     *
     * @param dataType 数据类型
     * @return 合规检查结果
     */
    com.petshop.dto.risk.DataComplianceCheckDTO checkDataCompliance(String dataType);

    /**
     * 批量数据合规检查
     *
     * @param dataTypes 数据类型列表
     * @return 检查结果列表
     */
    List<com.petshop.dto.risk.DataComplianceCheckDTO> batchCheckDataCompliance(List<String> dataTypes);

    /**
     * 数据访问统计
     *
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 统计数据
     */
    com.petshop.dto.risk.DataStatisticsDTO getDataAccessStatistics(LocalDateTime startTime, LocalDateTime endTime);

    /**
     * 按用户统计访问次数
     *
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @param limit     返回数量
     * @return 用户访问统计
     */
    List<Map<String, Object>> countAccessByUser(LocalDateTime startTime, LocalDateTime endTime, int limit);

    /**
     * 按数据类型统计
     *
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 数据类型统计
     */
    Map<String, Long> countByDataType(LocalDateTime startTime, LocalDateTime endTime);

    /**
     * 按操作类型统计
     *
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 操作类型统计
     */
    Map<String, Long> countByAction(LocalDateTime startTime, LocalDateTime endTime);

    /**
     * 检测批量数据操作
     * 检测是否存在批量数据操作风险
     *
     * @param userId 用户 ID
     * @param threshold 阈值
     * @param minutes 时间窗口（分钟）
     * @return 是否疑似批量操作风险
     */
    boolean detectBatchOperation(Integer userId, int threshold, int minutes);

    /**
     * 检测非工作时间访问
     *
     * @param userId 用户 ID
     * @return 是否疑似非工作时间访问
     */
    boolean detectOffHourAccess(Integer userId);

    /**
     * 导出数据访问日志
     *
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return CSV 内容
     */
    String exportDataAccessLogs(LocalDateTime startTime, LocalDateTime endTime);

    /**
     * 清理过期日志
     *
     * @param retainDays 保留天数
     * @return 清理的日志数量
     */
    int cleanupExpiredLogs(int retainDays);
}
