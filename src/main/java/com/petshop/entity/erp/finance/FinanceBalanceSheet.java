package com.petshop.entity.erp.finance;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 资产负债表实体
 * 用于记录资产负债表数据
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("erp_finance_balance_sheet")
public class FinanceBalanceSheet implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("report_number")
    private String reportNumber;

    @TableField("report_type")
    private String reportType;

    @TableField("report_date")
    private LocalDateTime reportDate;

    @TableField("period")
    private String period;

    @TableField("status")
    private String status;

    @TableField("asset_type")
    private String assetType;

    @TableField("asset_subject")
    private String assetSubject;

    @TableField("asset_subject_code")
    private String assetSubjectCode;

    @TableField("beginning_balance")
    private BigDecimal beginningBalance;

    @TableField("ending_balance")
    private BigDecimal endingBalance;

    @TableField("change_amount")
    private BigDecimal changeAmount;

    @TableField("change_rate")
    private BigDecimal changeRate;

    @TableField("liability_type")
    private String liabilityType;

    @TableField("liability_subject")
    private String liabilitySubject;

    @TableField("liability_subject_code")
    private String liabilitySubjectCode;

    @TableField("liability_beginning_balance")
    private BigDecimal liabilityBeginningBalance;

    @TableField("liability_ending_balance")
    private BigDecimal liabilityEndingBalance;

    @TableField("equity_type")
    private String equityType;

    @TableField("equity_subject")
    private String equitySubject;

    @TableField("equity_subject_code")
    private String equitySubjectCode;

    @TableField("equity_beginning_balance")
    private BigDecimal equityBeginningBalance;

    @TableField("equity_ending_balance")
    private BigDecimal equityEndingBalance;

    @TableField("total_assets")
    private BigDecimal totalAssets;

    @TableField("total_liabilities")
    private BigDecimal totalLiabilities;

    @TableField("total_equity")
    private BigDecimal totalEquity;

    @TableField("asset_liability_ratio")
    private BigDecimal assetLiabilityRatio;

    @TableField("current_ratio")
    private BigDecimal currentRatio;

    @TableField("quick_ratio")
    private BigDecimal quickRatio;

    @TableField("analysis")
    private String analysis;

    @TableField("creator_id")
    private Integer creatorId;

    @TableField("creator_name")
    private String creatorName;

    @TableField("approver_id")
    private Integer approverId;

    @TableField("approver_name")
    private String approverName;

    @TableField("approve_time")
    private LocalDateTime approveTime;

    @TableField("remark")
    private String remark;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
