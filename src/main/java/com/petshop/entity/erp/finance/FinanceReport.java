package com.petshop.entity.erp.finance;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 财务报表实体类
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("erp_finance_report")
public class FinanceReport implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("report_no")
    private String reportNo;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("report_type")
    private String reportType;

    @TableField("start_date")
    private LocalDateTime startDate;

    @TableField("end_date")
    private LocalDateTime endDate;

    @TableField("total_revenue")
    private BigDecimal totalRevenue;

    @TableField("total_expense")
    private BigDecimal totalExpense;

    @TableField("net_profit")
    private BigDecimal netProfit;

    @TableField("report_data")
    private String reportData;

    @TableField("status")
    private String status;

    @TableField("generated_by")
    private Long generatedBy;

    @TableField("remark")
    private String remark;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableField("generated_time")
    private LocalDateTime generatedTime;
}
