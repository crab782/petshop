package com.petshop.entity.erp.finance;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 费用管理实体
 * 用于记录费用管理信息
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("erp_finance_expense")
public class FinanceExpense implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("expense_number")
    private String expenseNumber;

    @TableField("expense_type")
    private String expenseType;

    @TableField("expense_category")
    private String expenseCategory;

    @TableField("status")
    private String status;

    @TableField("expense_date")
    private LocalDateTime expenseDate;

    @TableField("department_id")
    private Integer departmentId;

    @TableField("department_name")
    private String departmentName;

    @TableField("employee_id")
    private Integer employeeId;

    @TableField("employee_name")
    private String employeeName;

    @TableField("expense_subject")
    private String expenseSubject;

    @TableField("expense_amount")
    private BigDecimal expenseAmount;

    @TableField("tax_amount")
    private BigDecimal taxAmount;

    @TableField("total_amount")
    private BigDecimal totalAmount;

    @TableField("payment_method")
    private String paymentMethod;

    @TableField("invoice_type")
    private String invoiceType;

    @TableField("invoice_number")
    private String invoiceNumber;

    @TableField("invoice_attachment")
    private String invoiceAttachment;

    @TableField("expense_description")
    private String expenseDescription;

    @TableField("applicant_id")
    private Integer applicantId;

    @TableField("applicant_name")
    private String applicantName;

    @TableField("apply_time")
    private LocalDateTime applyTime;

    @TableField("approver_id")
    private Integer approverId;

    @TableField("approver_name")
    private String approverName;

    @TableField("approve_time")
    private LocalDateTime approveTime;

    @TableField("approve_opinion")
    private String approveOpinion;

    @TableField("payment_status")
    private String paymentStatus;

    @TableField("payment_time")
    private LocalDateTime paymentTime;

    @TableField("remark")
    private String remark;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
