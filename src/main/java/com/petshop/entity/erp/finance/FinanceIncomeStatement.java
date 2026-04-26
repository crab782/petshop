package com.petshop.entity.erp.finance;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 利润表实体
 * 用于记录利润表数据
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("erp_finance_income_statement")
public class FinanceIncomeStatement implements Serializable {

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

    @TableField("subject_code")
    private String subjectCode;

    @TableField("subject_name")
    private String subjectName;

    @TableField("current_amount")
    private BigDecimal currentAmount;

    @TableField("previous_amount")
    private BigDecimal previousAmount;

    @TableField("change_amount")
    private BigDecimal changeAmount;

    @TableField("change_rate")
    private BigDecimal changeRate;

    @TableField("operating_revenue")
    private BigDecimal operatingRevenue;

    @TableField("operating_cost")
    private BigDecimal operatingCost;

    @TableField("gross_profit")
    private BigDecimal grossProfit;

    @TableField("operating_expense")
    private BigDecimal operatingExpense;

    @TableField("sales_expense")
    private BigDecimal salesExpense;

    @TableField("management_expense")
    private BigDecimal managementExpense;

    @TableField("finance_expense")
    private BigDecimal financeExpense;

    @TableField("operating_profit")
    private BigDecimal operatingProfit;

    @TableField("non_operating_income")
    private BigDecimal nonOperatingIncome;

    @TableField("non_operating_expense")
    private BigDecimal nonOperatingExpense;

    @TableField("total_profit")
    private BigDecimal totalProfit;

    @TableField("income_tax")
    private BigDecimal incomeTax;

    @TableField("net_profit")
    private BigDecimal netProfit;

    @TableField("yoy_revenue_growth")
    private BigDecimal yoyRevenueGrowth;

    @TableField("yoy_profit_growth")
    private BigDecimal yoyProfitGrowth;

    @TableField("gross_profit_rate")
    private BigDecimal grossProfitRate;

    @TableField("operating_profit_rate")
    private BigDecimal operatingProfitRate;

    @TableField("net_profit_rate")
    private BigDecimal netProfitRate;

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
