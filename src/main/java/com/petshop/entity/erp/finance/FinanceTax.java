package com.petshop.entity.erp.finance;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 税务申报实体
 * 用于记录税务申报信息
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("erp_finance_tax")
public class FinanceTax implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 税务申报 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Integer merchantId;

    /**
     * 申报单号
     */
    @TableField("tax_number")
    private String taxNumber;

    /**
     * 税种：vat-增值税/income_tax-企业所得税/surcharge-附加税/other-其他
     */
    @TableField("tax_type")
    private String taxType;

    /**
     * 申报类型：monthly-月报/quarterly-季报/yearly-年报
     */
    @TableField("declaration_type")
    private String declarationType;

    /**
     * 申报状态：draft-草稿/pending-待申报/declared-已申报/paid-已缴纳/overdue-逾期
     */
    @TableField("status")
    private String status;

    /**
     * 所属期开始日期
     */
    @TableField("period_start_date")
    private LocalDateTime periodStartDate;

    /**
     * 所属期结束日期
     */
    @TableField("period_end_date")
    private LocalDateTime periodEndDate;

    /**
     * 申报日期
     */
    @TableField("declaration_date")
    private LocalDateTime declarationDate;

    /**
     * 缴纳期限
     */
    @TableField("payment_deadline")
    private LocalDateTime paymentDeadline;

    /**
     * 实际缴纳日期
     */
    @TableField("actual_payment_date")
    private LocalDateTime actualPaymentDate;

    /**
     * 计税依据
     */
    @TableField("tax_base")
    private BigDecimal taxBase;

    /**
     * 税率
     */
    @TableField("tax_rate")
    private BigDecimal taxRate;

    /**
     * 应纳税额
     */
    @TableField("tax_payable")
    private BigDecimal taxPayable;

    /**
     * 减免税额
     */
    @TableField("tax_reduction")
    private BigDecimal taxReduction;

    /**
     * 减免原因
     */
    @TableField("reduction_reason")
    private String reductionReason;

    /**
     * 已纳税额
     */
    @TableField("tax_paid")
    private BigDecimal taxPaid;

    /**
     * 应补 (退) 税额
     */
    @TableField("tax_refund")
    private BigDecimal taxRefund;

    /**
     * 滞纳金
     */
    @TableField("late_fee")
    private BigDecimal lateFee;

    /**
     * 罚款
     */
    @TableField("fine")
    private BigDecimal fine;

    /**
     * 合计应缴金额
     */
    @TableField("total_payable")
    private BigDecimal totalPayable;

    /**
     * 纳税人识别号
     */
    @TableField("taxpayer_id")
    private String taxpayerId;

    /**
     * 纳税人名称
     */
    @TableField("taxpayer_name")
    private String taxpayerName;

    /**
     * 纳税人类型：general-一般纳税人/small-小规模纳税人
     */
    @TableField("taxpayer_type")
    private String taxpayerType;

    /**
     * 征收方式：collection-查账征收/deemed-核定征收
     */
    @TableField("collection_method")
    private String collectionMethod;

    /**
     * 主管税务机关
     */
    @TableField("tax_authority")
    private String taxAuthority;

    /**
     * 税务专管员
     */
    @TableField("tax_agent")
    private String taxAgent;

    /**
     * 申报方式：online-网上申报/office-大厅申报
     */
    @TableField("declaration_method")
    private String declarationMethod;

    /**
     * 申报表（JSON 格式）
     */
    @TableField("tax_form")
    private String taxForm;

    /**
     * 附报资料
     */
    @TableField("attachment")
    private String attachment;

    /**
     * 缴款方式：bank-银行转账/online-网上缴纳/counter-柜台缴纳
     */
    @TableField("payment_method")
    private String paymentMethod;

    /**
     * 缴款凭证号
     */
    @TableField("payment_voucher_number")
    private String paymentVoucherNumber;

    /**
     * 缴款凭证附件
     */
    @TableField("payment_voucher_attachment")
    private String paymentVoucherAttachment;

    /**
     * 经办人 ID
     */
    @TableField("handler_id")
    private Integer handlerId;

    /**
     * 经办人姓名
     */
    @TableField("handler_name")
    private String handlerName;

    /**
     * 审核人 ID
     */
    @TableField("approver_id")
    private Integer approverId;

    /**
     * 审核人姓名
     */
    @TableField("approver_name")
    private String approverName;

    /**
     * 审核时间
     */
    @TableField("approve_time")
    private LocalDateTime approveTime;

    /**
     * 备注
     */
    @TableField("remark")
    private String remark;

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
