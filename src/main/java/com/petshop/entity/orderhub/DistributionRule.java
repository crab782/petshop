package com.petshop.entity.orderhub;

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

    @TableField("product_id")
    private Integer productId;

    @TableField("service_id")
    private Integer serviceId;

    @TableField("category_id")
    private Integer categoryId;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("level_1_rate")
    private BigDecimal level1Rate;

    @TableField("level_2_rate")
    private BigDecimal level2Rate;

    @TableField("level_3_rate")
    private BigDecimal level3Rate;

    @TableField("fixed_amount")
    private BigDecimal fixedAmount;

    @TableField("min_order_amount")
    private BigDecimal minOrderAmount;

    @TableField("max_commission")
    private BigDecimal maxCommission;

    @TableField("distribution_mode")
    private String distributionMode;

    @TableField("settlement_cycle")
    private String settlementCycle;

    @TableField("settlement_delay_days")
    private Integer settlementDelayDays;

    @TableField("status")
    private String status;

    @TableField("effective_time")
    private LocalDateTime effectiveTime;

    @TableField("expire_time")
    private LocalDateTime expireTime;

    @TableField("priority")
    private Integer priority;

    @TableField("remark")
    private String remark;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
