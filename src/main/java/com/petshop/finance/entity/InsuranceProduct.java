package com.petshop.finance.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 保险产品实体类
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("insurance_product")
public class InsuranceProduct implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    /**
     * 保险产品名称
     */
    @TableField("name")
    private String name;

    /**
     * 保险类型：pet_medical-宠物医疗，live_quality-活体质
     */
    @TableField("type")
    private String type;

    /**
     * 保险公司名称
     */
    @TableField("insurance_company")
    private String insuranceCompany;

    /**
     * 保额
     */
    @TableField("coverage_amount")
    private BigDecimal coverageAmount;

    /**
     * 费率
     */
    @TableField("premium_rate")
    private BigDecimal premiumRate;

    /**
     * 最低保费
     */
    @TableField("min_premium")
    private BigDecimal minPremium;

    /**
     * 保障期限（天）
     */
    @TableField("coverage_period")
    private Integer coveragePeriod;

    /**
     * 等待期（天）
     */
    @TableField("waiting_period")
    private Integer waitingPeriod;

    /**
     * 产品描述
     */
    @TableField("description")
    private String description;

    /**
     * 保险条款
     */
    @TableField("terms")
    private String terms;

    /**
     * 状态：active-启用，inactive-禁用
     */
    @TableField("status")
    private String status;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
