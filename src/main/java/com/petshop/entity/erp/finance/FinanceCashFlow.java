package com.petshop.entity.erp.finance;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 现金流量表实体
 * 用于记录现金流量表数据
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("erp_finance_cash_flow")
public class FinanceCashFlow implements Serializable {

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

    @TableField("cash_flow_type")
    private String cashFlowType;

    @TableField("subject_code")
    private String subjectCode;

    @TableField("subject_name")
    private String subjectName;

    @TableField("cash_inflow")
    private BigDecimal cashInflow;

    @TableField("cash_outflow")
    private BigDecimal cashOutflow;

    @TableField("net_cash_flow")
    private BigDecimal netCashFlow;

    @TableField("operating_cash_inflow")
    private BigDecimal operatingCashInflow;

    @TableField("operating_cash_outflow")
    private BigDecimal operatingCashOutflow;

    @TableField("operating_net_cash_flow")
    private BigDecimal operatingNetCashFlow;

    @TableField("investing_cash_inflow")
    private BigDecimal investingCashInflow;

    @TableField("investing_cash_outflow")
    private BigDecimal investingCashOutflow;

    @TableField("investing_net_cash_flow")
    private BigDecimal investingNetCashFlow;

    @TableField("financing_cash_inflow")
    private BigDecimal financingCashInflow;

    @TableField("financing_cash_outflow")
    private BigDecimal financingCashOutflow;

    @TableField("financing_net_cash_flow")
    private BigDecimal financingNetCashFlow;

    @TableField("cash_equivalent_beginning")
    private BigDecimal cashEquivalentBeginning;

    @TableField("cash_equivalent_ending")
    private BigDecimal cashEquivalentEnding;

    @TableField("cash_increase")
    private BigDecimal cashIncrease;

    @TableField("free_cash_flow")
    private BigDecimal freeCashFlow;

    @TableField("operating_cash_ratio")
    private BigDecimal operatingCashRatio;

    @TableField("cash_coverage_ratio")
    private BigDecimal cashCoverageRatio;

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
