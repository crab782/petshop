package com.petshop.entity.bi;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * BI 数据采集任务表实体类
 * 用于存储采集任务配置
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("bi_collection_task")
public class BiCollectionTask implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 任务编码
     */
    @TableField("task_code")
    private String taskCode;

    /**
     * 任务名称
     */
    @TableField("task_name")
    private String taskName;

    /**
     * 任务类型：full/incremental/realtime
     */
    @TableField("task_type")
    private String taskType;

    /**
     * 业务域：user/merchant/order/service/product/revenue
     */
    @TableField("business_domain")
    private String businessDomain;

    /**
     * 数据源类型：mysql/api/file/kafka
     */
    @TableField("source_type")
    private String sourceType;

    /**
     * 数据源配置
     */
    @TableField("source_config")
    private String sourceConfig;

    /**
     * 目标表名
     */
    @TableField("target_table")
    private String targetTable;

    /**
     * 目标表配置
     */
    @TableField("target_config")
    private String targetConfig;

    /**
     * 字段映射关系
     */
    @TableField("field_mapping")
    private String fieldMapping;

    /**
     * 数据转换规则
     */
    @TableField("transform_rules")
    private String transformRules;

    /**
     * 调度类型：manual/cron/fixed_rate/fixed_delay
     */
    @TableField("schedule_type")
    private String scheduleType;

    /**
     * Cron 表达式
     */
    @TableField("cron_expression")
    private String cronExpression;

    /**
     * 调度间隔（秒）
     */
    @TableField("schedule_interval")
    private Integer scheduleInterval;

    /**
     * 最后执行时间
     */
    @TableField("last_execution_time")
    private LocalDateTime lastExecutionTime;

    /**
     * 下次执行时间
     */
    @TableField("next_execution_time")
    private LocalDateTime nextExecutionTime;

    /**
     * 超时时间（秒）
     */
    @TableField("timeout_seconds")
    private Integer timeoutSeconds;

    /**
     * 重试次数
     */
    @TableField("retry_count")
    private Integer retryCount;

    /**
     * 最大重试次数
     */
    @TableField("max_retry_count")
    private Integer maxRetryCount;

    /**
     * 重试间隔（秒）
     */
    @TableField("retry_interval")
    private Integer retryInterval;

    /**
     * 是否启用：0-否，1-是
     */
    @TableField("is_active")
    private Boolean isActive;

    /**
     * 是否运行中：0-否，1-是
     */
    @TableField("is_running")
    private Boolean isRunning;

    /**
     * 执行次数
     */
    @TableField("execution_count")
    private Long executionCount;

    /**
     * 成功次数
     */
    @TableField("success_count")
    private Long successCount;

    /**
     * 失败次数
     */
    @TableField("failed_count")
    private Long failedCount;

    /**
     * 累计采集记录数
     */
    @TableField("total_records")
    private Long totalRecords;

    /**
     * 所有者类型：platform/merchant
     */
    @TableField("owner_type")
    private String ownerType;

    /**
     * 所有者 ID
     */
    @TableField("owner_id")
    private Long ownerId;

    /**
     * 通知配置
     */
    @TableField("notification_config")
    private String notificationConfig;

    /**
     * 任务描述
     */
    @TableField("description")
    private String description;

    /**
     * 创建人 ID
     */
    @TableField("created_by")
    private Long createdBy;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
