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
@TableName("analytics_funnel_stats")
public class AnalyticsFunnelStats implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("funnel_id")
    private Long funnelId;

    @TableField("funnel_name")
    private String funnelName;

    @TableField("stat_date")
    private LocalDate statDate;

    @TableField("step_name")
    private String stepName;

    @TableField("step_order")
    private Integer stepOrder;

    @TableField("user_count")
    private Long userCount;

    @TableField("conversion_rate")
    private BigDecimal conversionRate;

    @TableField("drop_off_rate")
    private BigDecimal dropOffRate;

    @TableField("avg_time_spent")
    private Integer avgTimeSpent;

    @TableField("extra_data")
    private String extraData;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}
