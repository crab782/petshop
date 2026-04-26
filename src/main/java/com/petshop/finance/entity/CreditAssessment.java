package com.petshop.finance.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 信用评估实体类
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("credit_assessment")
public class CreditAssessment implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("user_id")
    private Integer userId;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("credit_score")
    private Integer creditScore;

    @TableField("credit_level")
    private String creditLevel;

    @TableField("assessment_data")
    private String assessmentData;

    @TableField("risk_level")
    private String riskLevel;

    @TableField("assessed_at")
    private LocalDateTime assessedAt;

    @TableField("valid_until")
    private java.time.LocalDate validUntil;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
