package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("ab_test_result")
public class AbTestResult implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("ab_test_id")
    private Integer abTestId;

    @TableField("group_id")
    private Integer groupId;

    @TableField("user_id")
    private Integer userId;

    @TableField("metric_name")
    private String metricName;

    @TableField("metric_value")
    private String metricValue;

    @TableField("event_time")
    private LocalDateTime eventTime;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
