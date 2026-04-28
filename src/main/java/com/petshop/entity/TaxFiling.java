package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 税务申报表
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("tax_filing")
public class TaxFiling implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 申报 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 申报周期：格式 yyyy-MM（如 2024-01）
     */
    @TableField("filing_period")
    private String filingPeriod;

    /**
     * 申报类型：1-月度申报，2-季度申报，3-年度申报
     */
    @TableField("filing_type")
    private Integer filingType;

    /**
     * 应税收入总额
     */
    @TableField("taxable_income")
    private BigDecimal taxableIncome;

    /**
     * 销售额
     */
    @TableField("sales_amount")
    private BigDecimal salesAmount;

    /**
     * 服务收入
     */
    @TableField("service_income")
    private BigDecimal serviceIncome;

    /**
     * 商品销售收入
     */
    @TableField("product_income")
    private BigDecimal productIncome;

    /**
     * 佣金收入
     */
    @TableField("commission_income")
    private BigDecimal commissionIncome;

    /**
     * 广告收入
     */
    @TableField("advertising_income")
    private BigDecimal advertisingIncome;

    /**
     * 会员收入
     */
    @TableField("membership_income")
    private BigDecimal membershipIncome;

    /**
     * 其他收入
     */
    @TableField("other_income")
    private BigDecimal otherIncome;

    /**
     * 可抵扣成本
     */
    @TableField("deductible_cost")
    private BigDecimal deductibleCost;

    /**
     * 可抵扣费用
     */
    @TableField("deductible_expense")
    private BigDecimal deductibleExpense;

    /**
     * 应纳税所得额
     */
    @TableField("taxable_amount")
    private BigDecimal taxableAmount;

    /**
     * 适用税率（百分比）
     */
    @TableField("tax_rate")
    private BigDecimal taxRate;

    /**
     * 应纳税额
     */
    @TableField("tax_payable")
    private BigDecimal taxPayable;

    /**
     * 已预缴税额
     */
    @TableField("prepaid_tax")
    private BigDecimal prepaidTax;

    /**
     * 应补（退）税额
     */
    @TableField("tax_balance")
    private BigDecimal taxBalance;

    /**
     * 申报状态：0-草稿，1-待审核，2-已审核，3-已申报，4-已完成
     */
    @TableField("filing_status")
    private Integer filingStatus;

    /**
     * 申报人 ID
     */
    @TableField("filed_by")
    private Long filedBy;

    /**
     * 申报时间
     */
    @TableField("filed_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime filedTime;

    /**
     * 审核人 ID
     */
    @TableField("auditor_id")
    private Long auditorId;

    /**
     * 审核时间
     */
    @TableField("audit_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime auditTime;

    /**
     * 审核备注
     */
    @TableField("audit_remark")
    private String auditRemark;

    /**
     * 税务机关
     */
    @TableField("tax_authority")
    private String taxAuthority;

    /**
     * 申报流水号
     */
    @TableField("filing_serial_no")
    private String filingSerialNo;

    /**
     * 申报文件 URL
     */
    @TableField("filing_file")
    private String filingFile;

    /**
     * 备注
     */
    @TableField("remark")
    private String remark;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;
}
