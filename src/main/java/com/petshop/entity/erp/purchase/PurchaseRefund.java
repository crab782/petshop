package com.petshop.entity.erp.purchase;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 采购退款实体
 * 用于记录采购退货退款信息
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("erp_purchase_refund")
public class PurchaseRefund implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 退款 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    /**
     * 退款单号
     */
    @TableField("refund_number")
    private String refundNumber;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Integer merchantId;

    /**
     * 采购订单 ID
     */
    @TableField("purchase_order_id")
    private Integer purchaseOrderId;

    /**
     * 采购订单号
     */
    @TableField("purchase_order_number")
    private String purchaseOrderNumber;

    /**
     * 入库单 ID
     */
    @TableField("in_record_id")
    private Integer inRecordId;

    /**
     * 入库单号
     */
    @TableField("in_record_number")
    private String inRecordNumber;

    /**
     * 验收单 ID
     */
    @TableField("check_id")
    private Integer checkId;

    /**
     * 验收单号
     */
    @TableField("check_number")
    private String checkNumber;

    /**
     * 供应商 ID
     */
    @TableField("supplier_id")
    private Integer supplierId;

    /**
     * 供应商名称
     */
    @TableField("supplier_name")
    private String supplierName;

    /**
     * 退款类型：return-退货/refund-退款/exchange-换货
     */
    @TableField("refund_type")
    private String refundType;

    /**
     * 退款状态：pending-待审核/approved-已审核/sending-退货中/received-已收货/refunded-已退款/completed-已完成/cancelled-已取消
     */
    @TableField("status")
    private String status;

    /**
     * 商品 ID
     */
    @TableField("product_id")
    private Integer productId;

    /**
     * 商品名称
     */
    @TableField("product_name")
    private String productName;

    /**
     * 规格型号
     */
    @TableField("specification")
    private String specification;

    /**
     * 单位
     */
    @TableField("unit")
    private String unit;

    /**
     * 退货数量
     */
    @TableField("return_quantity")
    private Integer returnQuantity;

    /**
     * 采购单价
     */
    @TableField("purchase_price")
    private BigDecimal purchasePrice;

    /**
     * 退货总金额
     */
    @TableField("total_amount")
    private BigDecimal totalAmount;

    /**
     * 退款金额
     */
    @TableField("refund_amount")
    private BigDecimal refundAmount;

    /**
     * 扣减金额
     */
    @TableField("deduction_amount")
    private BigDecimal deductionAmount;

    /**
     * 扣减原因
     */
    @TableField("deduction_reason")
    private String deductionReason;

    /**
     * 实际退款金额
     */
    @TableField("actual_refund_amount")
    private BigDecimal actualRefundAmount;

    /**
     * 批次号
     */
    @TableField("batch_number")
    private String batchNumber;

    /**
     * 退货原因：quality-质量问题/wrong-发错货/damage-破损/expired-过期/other-其他
     */
    @TableField("return_reason")
    private String returnReason;

    /**
     * 退货说明
     */
    @TableField("return_description")
    private String returnDescription;

    /**
     * 问题描述
     */
    @TableField("problem_description")
    private String problemDescription;

    /**
     * 证据图片
     */
    @TableField("evidence_images")
    private String evidenceImages;

    /**
     * 处理方式：refund-退款/exchange-换货/credit-抵扣货款
     */
    @TableField("handle_method")
    private String handleMethod;

    /**
     * 退货方式：self_delivery-自提/logistics-物流
     */
    @TableField("return_method")
    private String returnMethod;

    /**
     * 物流公司
     */
    @TableField("logistics_company")
    private String logisticsCompany;

    /**
     * 物流单号
     */
    @TableField("logistics_number")
    private String logisticsNumber;

    /**
     * 发货人
     */
    @TableField("sender_name")
    private String senderName;

    /**
     * 发货电话
     */
    @TableField("sender_phone")
    private String senderPhone;

    /**
     * 发货地址
     */
    @TableField("sender_address")
    private String senderAddress;

    /**
     * 发货时间
     */
    @TableField("send_time")
    private LocalDateTime sendTime;

    /**
     * 收货人
     */
    @TableField("receiver_name")
    private String receiverName;

    /**
     * 收货电话
     */
    @TableField("receiver_phone")
    private String receiverPhone;

    /**
     * 收货地址
     */
    @TableField("receiver_address")
    private String receiverAddress;

    /**
     * 收货时间
     */
    @TableField("receive_time")
    private LocalDateTime receiveTime;

    /**
     * 退款方式：bank_transfer-银行转账/alipay-支付宝/wechat-微信/cash-现金
     */
    @TableField("refund_method")
    private String refundMethod;

    /**
     * 退款账户
     */
    @TableField("refund_account")
    private String refundAccount;

    /**
     * 退款时间
     */
    @TableField("refund_time")
    private LocalDateTime refundTime;

    /**
     * 申请人 ID
     */
    @TableField("applicant_id")
    private Integer applicantId;

    /**
     * 申请人姓名
     */
    @TableField("applicant_name")
    private String applicantName;

    /**
     * 申请时间
     */
    @TableField("apply_time")
    private LocalDateTime applyTime;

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
     * 审核意见
     */
    @TableField("approve_opinion")
    private String approveOpinion;

    /**
     * 供应商确认
     */
    @TableField("supplier_confirm")
    private Boolean supplierConfirm;

    /**
     * 供应商确认时间
     */
    @TableField("supplier_confirm_time")
    private LocalDateTime supplierConfirmTime;

    /**
     * 供应商意见
     */
    @TableField("supplier_opinion")
    private String supplierOpinion;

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
