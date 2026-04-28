package com.petshop.entity.analytics;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("analytics_daily_stats")
public class AnalyticsDailyStats implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("stat_date")
    private LocalDate statDate;

    @TableField("stat_type")
    private String statType;

    @TableField("dimension_key")
    private String dimensionKey;

    @TableField("dimension_value")
    private String dimensionValue;

    @TableField("metric_name")
    private String metricName;

    @TableField("metric_value")
    private BigDecimal metricValue;

    @TableField("metric_count")
    private Long metricCount;

    @TableField("metric_sum")
    private BigDecimal metricSum;

    @TableField("metric_avg")
    private BigDecimal metricAvg;

    @TableField("metric_max")
    private BigDecimal metricMax;

    @TableField("metric_min")
    private BigDecimal metricMin;

    @TableField("extra_data")
    private String extraData;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
