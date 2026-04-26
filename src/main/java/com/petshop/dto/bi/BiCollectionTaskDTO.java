package com.petshop.dto.bi;

import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * BI 数据采集任务 DTO
 * 用于数据传输
 */
@Data
public class BiCollectionTaskDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 任务编码
     */
    private String taskCode;

    /**
     * 任务名称
     */
    private String taskName;

    /**
     * 任务类型：full/incremental/realtime
     */
    private String taskType;

    /**
     * 业务域：user/merchant/order/service/product/revenue
     */
    private String businessDomain;

    /**
     * 数据源类型：mysql/api/file/kafka
     */
    private String sourceType;

    /**
     * 数据源配置
     */
    private String sourceConfig;

    /**
     * 目标表名
     */
    private String targetTable;

    /**
     * 目标表配置
     */
    private String targetConfig;

    /**
     * 字段映射关系
     */
    private String fieldMapping;

    /**
     * 数据转换规则
     */
    private String transformRules;

    /**
     * 调度类型：manual/cron/fixed_rate/fixed_delay
     */
    private String scheduleType;

    /**
     * Cron 表达式
     */
    private String cronExpression;

    /**
     * 调度间隔（秒）
     */
    private Integer scheduleInterval;

    /**
     * 超时时间（秒）
     */
    private Integer timeoutSeconds;

    /**
     * 重试次数
     */
    private Integer retryCount;

    /**
     * 最大重试次数
     */
    private Integer maxRetryCount;

    /**
     * 重试间隔（秒）
     */
    private Integer retryInterval;

    /**
     * 是否启用：0-否，1-是
     */
    private Boolean isActive;

    /**
     * 所有者类型：platform/merchant
     */
    private String ownerType;

    /**
     * 所有者 ID
     */
    private Long ownerId;

    /**
     * 通知配置
     */
    private String notificationConfig;

    /**
     * 任务描述
     */
    private String description;
}
