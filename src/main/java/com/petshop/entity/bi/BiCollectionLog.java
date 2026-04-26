package com.petshop.entity.bi;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * BI 数据采集日志表实体类
 * 用于存储采集记录
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("bi_collection_log")
public class BiCollectionLog implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 采集任务 ID
     */
    @TableField("task_id")
    private Long taskId;

    /**
     * 采集类型：full/incremental/realtime
     */
    @TableField("collection_type")
    private String collectionType;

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
     * 采集开始时间
     */
    @TableField("collection_start_time")
    private LocalDateTime collectionStartTime;

    /**
     * 采集结束时间
     */
    @TableField("collection_end_time")
    private LocalDateTime collectionEndTime;

    /**
     * 采集记录数
     */
    @TableField("record_count")
    private Long recordCount;

    /**
     * 成功记录数
     */
    @TableField("success_count")
    private Long successCount;

    /**
     * 失败记录数
     */
    @TableField("failed_count")
    private Long failedCount;

    /**
     * 数据大小（字节）
     */
    @TableField("data_size")
    private Long dataSize;

    /**
     * 采集状态：running/completed/failed/cancelled
     */
    @TableField("collection_status")
    private String collectionStatus;

    /**
     * 错误信息
     */
    @TableField("error_message")
    private String errorMessage;

    /**
     * 警告信息
     */
    @TableField("warning_message")
    private String warningMessage;

    /**
     * 执行日志
     */
    @TableField("execution_log")
    private String executionLog;

    /**
     * 采集执行者
     */
    @TableField("collected_by")
    private String collectedBy;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}
