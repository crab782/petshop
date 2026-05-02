package com.petshop.entity.marketing;

import com.baomidou.mybatisplus.annotation.*;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("marketing_member_benefit")
public class MemberBenefit implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("benefit_name")
    private String benefitName;

    @TableField("benefit_code")
    private String benefitCode;

    @TableField("benefit_type")
    private String benefitType;

    @TableField("benefit_icon")
    private String benefitIcon;

    @TableField("benefit_value")
    private BigDecimal benefitValue;

    @TableField("benefit_unit")
    private String benefitUnit;

    @TableField("benefit_desc")
    private String benefitDesc;

    @TableField("applicable_levels")
    private String applicableLevels;

    @TableField("usage_limit_type")
    private String usageLimitType;

    @TableField("usage_limit_value")
    private Integer usageLimitValue;

    @TableField("usage_period")
    private String usagePeriod;

    @TableField("valid_days")
    private Integer validDays;

    @TableField("auto_grant")
    private Boolean autoGrant;

    @TableField("grant_condition")
    private String grantCondition;

    @TableField("redeem_points")
    private Integer redeemPoints;

    @TableField("redeem_limit")
    private Integer redeemLimit;

    @TableField("description")
    private String description;

    @TableField("status")
    private String status;

    @TableField("sort_order")
    private Integer sortOrder;

    public Integer getSort() {
        return this.sortOrder;
    }

    public void setSort(Integer sort) {
        this.sortOrder = sort;
    }

    @TableField(value = "created_by", fill = FieldFill.INSERT)
    private Long createdBy;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;

    @TableField("deleted")
    @TableLogic
    private Boolean deleted;
}
