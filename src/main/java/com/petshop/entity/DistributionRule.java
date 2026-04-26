package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("distribution_rule")
public class DistributionRule implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("rule_name")
    private String ruleName;

    @TableField("rule_type")
    private String ruleType;

    @TableField("rule_code")
    private String ruleCode;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("category_id")
    private Integer categoryId;

    @TableField("platform_rate")
    private BigDecimal platformRate;

    @TableField("merchant_rate")
    private BigDecimal merchantRate;

    @TableField("distributor_rate")
    private BigDecimal distributorRate;

    @TableField("other_rates")
    private String otherRates;

    @TableField("priority")
    private Integer priority;

    @TableField("min_amount")
    private BigDecimal minAmount;

    @TableField("max_amount")
    private BigDecimal maxAmount;

    @TableField("status")
    private String status;

    @TableField("effective_at")
    private LocalDateTime effectiveAt;

    @TableField("expires_at")
    private LocalDateTime expiresAt;

    @TableField("description")
    private String description;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
