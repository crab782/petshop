package com.petshop.entity.monitor;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 监控指标实体类
 * 用于记录系统监控指标数据
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("monitor_metric")
@Schema(description = "监控指标")
public class MonitorMetric implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 指标名称
     */
    @TableField("metric_name")
    @Schema(description = "指标名称")
    private String metricName;

    /**
     * 指标编码（唯一标识）
     */
    @TableField("metric_code")
    @Schema(description = "指标编码（唯一标识）")
    private String metricCode;

    /**
     * 指标类型：system-系统指标，business-业务指标，performance-性能指标，custom-自定义指标
     */
    @TableField("metric_type")
    @Schema(description = "指标类型：system-系统指标，business-业务指标，performance-性能指标，custom-自定义指标")
    private String metricType;

    /**
     * 指标分类
     */
    @TableField("metric_category")
    @Schema(description = "指标分类")
    private String metricCategory;

    /**
     * 指标单位
     */
    @TableField("metric_unit")
    @Schema(description = "指标单位")
    private String metricUnit;

    /**
     * 指标描述
     */
    @TableField("description")
    @Schema(description = "指标描述")
    private String description;

    /**
     * 数据源类型：database-数据库，api-API接口，log-日志，mq-消息队列
     */
    @TableField("data_source_type")
    @Schema(description = "数据源类型：database-数据库，api-API接口，log-日志，mq-消息队列")
    private String dataSourceType;

    /**
     * 数据源配置（JSON格式）
     */
    @TableField("data_source_config")
    @Schema(description = "数据源配置（JSON格式）")
    private String dataSourceConfig;

    /**
     * 采集频率（秒）
     */
    @TableField("collect_interval")
    @Schema(description = "采集频率（秒）")
    private Integer collectInterval;

    /**
     * 阈值下限
     */
    @TableField("threshold_min")
    @Schema(description = "阈值下限")
    private BigDecimal thresholdMin;

    /**
     * 阈值上限
     */
    @TableField("threshold_max")
    @Schema(description = "阈值上限")
    private BigDecimal thresholdMax;

    /**
     * 预警阈值下限
     */
    @TableField("warning_threshold_min")
    @Schema(description = "预警阈值下限")
    private BigDecimal warningThresholdMin;

    /**
     * 预警阈值上限
     */
    @TableField("warning_threshold_max")
    @Schema(description = "预警阈值上限")
    private BigDecimal warningThresholdMax;

    /**
     * 当前值
     */
    @TableField("current_value")
    @Schema(description = "当前值")
    private BigDecimal currentValue;

    /**
     * 上次采集值
     */
    @TableField("last_value")
    @Schema(description = "上次采集值")
    private BigDecimal lastValue;

    /**
     * 上次采集时间
     */
    @TableField("last_collect_time")
    @Schema(description = "上次采集时间")
    private LocalDateTime lastCollectTime;

    /**
     * 状态：normal-正常，warning-预警，critical-严重，unknown-未知
     */
    @TableField("status")
    @Schema(description = "状态：normal-正常，warning-预警，critical-严重，unknown-未知")
    private String status;

    /**
     * 是否启用：0-禁用，1-启用
     */
    @TableField("enabled")
    @Schema(description = "是否启用：0-禁用，1-启用")
    private Integer enabled;

    /**
     * 关联实体类型（如：merchant，user，order等）
     */
    @TableField("entity_type")
    @Schema(description = "关联实体类型（如：merchant，user，order等）")
    private String entityType;

    /**
     * 关联实体 ID
     */
    @TableField("entity_id")
    @Schema(description = "关联实体 ID")
    private Integer entityId;

    /**
     * 标签（JSON格式，用于分类和筛选）
     */
    @TableField("tags")
    @Schema(description = "标签（JSON格式，用于分类和筛选）")
    private String tags;

    /**
     * 扩展配置（JSON格式）
     */
    @TableField("extra_config")
    @Schema(description = "扩展配置（JSON格式）")
    private String extraConfig;

    /**
     * 备注
     */
    @TableField("remark")
    @Schema(description = "备注")
    private String remark;

    /**
     * 创建人 ID
     */
    @TableField(value = "created_by", fill = FieldFill.INSERT)
    @Schema(description = "创建人 ID")
    private Integer createdBy;

    /**
     * 更新人 ID
     */
    @TableField(value = "updated_by", fill = FieldFill.INSERT_UPDATE)
    @Schema(description = "更新人 ID")
    private Integer updatedBy;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;

    /**
     * 逻辑删除标志：0-未删除，1-已删除
     */
    @TableLogic
    @TableField("deleted")
    @Schema(description = "逻辑删除标志：0-未删除，1-已删除")
    private Integer deleted;
}
