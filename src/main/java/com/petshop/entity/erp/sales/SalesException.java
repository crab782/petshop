package com.petshop.entity.erp.sales;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 销售异常实体
 * 用于记录销售异常情况
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("erp_sales_exception")
public class SalesException implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 异常 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    /**
     * 异常单号
     */
    @TableField("exception_number")
    private String exceptionNumber;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Integer merchantId;

    /**
     * 异常类型：price_error-价格错误/stock_error-库存错误/order_error-订单错误/payment_error-支付异常/delivery_error-配送异常/customer_complaint-客户投诉/return_exception-退货异常
     */
    @TableField("exception_type")
    private String exceptionType;

    /**
     * 异常级别：low-一般/medium-中等/high-严重/critical-紧急
     */
    @TableField("exception_level")
    private String exceptionLevel;

    /**
     * 异常状态：pending-待处理/processing-处理中/resolved-已解决/closed-已关闭
     */
    @TableField("status")
    private String status;

    /**
     * 关联单据类型
     */
    @TableField("related_doc_type")
    private String relatedDocType;

    /**
     * 关联单据 ID
     */
    @TableField("related_doc_id")
    private Integer relatedDocId;

    /**
     * 关联单据号
     */
    @TableField("related_doc_number")
    private String relatedDocNumber;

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
     * 客户 ID
     */
    @TableField("customer_id")
    private Integer customerId;

    /**
     * 客户名称
     */
    @TableField("customer_name")
    private String customerName;

    /**
     * 客户电话
     */
    @TableField("customer_phone")
    private String customerPhone;

    /**
     * 订单金额
     */
    @TableField("order_amount")
    private BigDecimal orderAmount;

    /**
     * 异常描述
     */
    @TableField("exception_description")
    private String exceptionDescription;

    /**
     * 异常原因
     */
    @TableField("exception_reason")
    private String exceptionReason;

    /**
     * 影响范围
     */
    @TableField("impact_scope")
    private String impactScope;

    /**
     * 影响金额
     */
    @TableField("impact_amount")
    private BigDecimal impactAmount;

    /**
     * 证据材料
     */
    @TableField("evidence_materials")
    private String evidenceMaterials;

    /**
     * 处理方案
     */
    @TableField("handling_plan")
    private String handlingPlan;

    /**
     * 处理措施
     */
    @TableField("handling_measure")
    private String handlingMeasure;

    /**
     * 处理结果
     */
    @TableField("handling_result")
    private String handlingResult;

    /**
     * 补偿金额
     */
    @TableField("compensation_amount")
    private BigDecimal compensationAmount;

    /**
     * 补偿方式：refund-退款/coupon-优惠券/points-积分/cash-现金
     */
    @TableField("compensation_method")
    private String compensationMethod;

    /**
     * 客户满意度：very_satisfied-非常满意/satisfied-满意/neutral-一般/dissatisfied-不满意/very_dissatisfied-非常不满意
     */
    @TableField("customer_satisfaction")
    private String customerSatisfaction;

    /**
     * 客户反馈
     */
    @TableField("customer_feedback")
    private String customerFeedback;

    /**
     * 发现人 ID
     */
    @TableField("finder_id")
    private Integer finderId;

    /**
     * 发现人姓名
     */
    @TableField("finder_name")
    private String finderName;

    /**
     * 发现时间
     */
    @TableField("find_time")
    private LocalDateTime findTime;

    /**
     * 处理人 ID
     */
    @TableField("handler_id")
    private Integer handlerId;

    /**
     * 处理人姓名
     */
    @TableField("handler_name")
    private String handlerName;

    /**
     * 处理时间
     */
    @TableField("handle_time")
    private LocalDateTime handleTime;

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
     * 关闭时间
     */
    @TableField("close_time")
    private LocalDateTime closeTime;

    /**
     * 预防措施
     */
    @TableField("preventive_measure")
    private String preventiveMeasure;

    /**
     * 责任部门
     */
    @TableField("responsible_department")
    private String responsibleDepartment;

    /**
     * 责任人 ID
     */
    @TableField("responsible_person_id")
    private Integer responsiblePersonId;

    /**
     * 责任人姓名
     */
    @TableField("responsible_person_name")
    private String responsiblePersonName;

    /**
     * 处罚措施
     */
    @TableField("penalty_measure")
    private String penaltyMeasure;

    /**
     * 是否已归档
     */
    @TableField("is_archived")
    private Boolean isArchived;

    /**
     * 归档时间
     */
    @TableField("archive_time")
    private LocalDateTime archiveTime;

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
