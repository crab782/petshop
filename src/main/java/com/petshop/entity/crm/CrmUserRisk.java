package com.petshop.entity.crm;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("crm_user_risk")
public class CrmUserRisk implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("user_id")
    private Integer userId;

    @TableField("risk_type")
    private String riskType;

    @TableField("risk_level")
    private String riskLevel;

    @TableField("risk_description")
    private String riskDescription;

    @TableField("violation_type")
    private String violationType;

    @TableField("violation_count")
    private Integer violationCount;

    @TableField("last_violation_time")
    private LocalDateTime lastViolationTime;

    @TableField("churn_probability")
    private Double churnProbability;

    @TableField("churn_reason")
    private String churnReason;

    @TableField("warning_level")
    private String warningLevel;

    @TableField("status")
    private String status;

    @TableField("remark")
    private String remark;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
