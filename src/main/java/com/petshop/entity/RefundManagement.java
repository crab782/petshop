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
 * 退款管理表
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("refund_management")
public class RefundManagement implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 退款 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 退款单号
     */
    @TableField("refund_no")
    private String refundNo;

    /**
     * 原订单 ID
     */
    @TableField("order_id")
    private Long orderId;

    /**
     * 订单类型：1-服务订单，2-商品订单
     */
    @TableField("order_type")
    private Integer orderType;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Long merchantId;

    /**
     * 用户 ID
     */
    @TableField("user_id")
    private Long userId;

    /**
     * 退款类型：1-仅退款，2-退货退款
     */
    @TableField("refund_type")
    private Integer refundType;

    /**
     * 退款原因：1-商品/服务质量问题，2-商品/服务与描述不符，3-超时未服务/未发货，4-用户不想要了，5-其他
     */
    @TableField("refund_reason")
    private Integer refundReason;

    /**
     * 退款说明
     */
    @TableField("refund_description")
    private String refundDescription;

    /**
     * 退款凭证图片 URL（多张用逗号分隔）
     */
    @TableField("refund_evidence")
    private String refundEvidence;

    /**
     * 订单金额
     */
    @TableField("order_amount")
    private BigDecimal orderAmount;

    /**
     * 申请退款金额
     */
    @TableField("apply_refund_amount")
    private BigDecimal applyRefundAmount;

    /**
     * 运费金额
     */
    @TableField("shipping_amount")
    private BigDecimal shippingAmount;

    /**
     * 实际退款金额
     */
    @TableField("actual_refund_amount")
    private BigDecimal actualRefundAmount;

    /**
     * 退款状态：0-待审核，1-审核中，2-审核通过，3-审核驳回，4-已退款，5-已取消
     */
    @TableField("refund_status")
    private Integer refundStatus;

    /**
     * 申请时间
     */
    @TableField("apply_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime applyTime;

    /**
     * 商家审核时间
     */
    @TableField("merchant_audit_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime merchantAuditTime;

    /**
     * 商家审核意见：0-待审核，1-同意，2-拒绝
     */
    @TableField("merchant_audit_opinion")
    private Integer merchantAuditOpinion;

    /**
     * 商家审核备注
     */
    @TableField("merchant_audit_remark")
    private String merchantAuditRemark;

    /**
     * 平台介入状态：0-未介入，1-介入中，2-已处理
     */
    @TableField("platform_intervention")
    private Integer platformIntervention;

    /**
     * 平台处理意见
     */
    @TableField("platform_opinion")
    private String platformOpinion;

    /**
     * 平台处理时间
     */
    @TableField("platform_handle_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime platformHandleTime;

    /**
     * 退货物流单号
     */
    @TableField("return_logistics_no")
    private String returnLogisticsNo;

    /**
     * 退货物流公司
     */
    @TableField("return_logistics_company")
    private String returnLogisticsCompany;

    /**
     * 退货时间
     */
    @TableField("return_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime returnTime;

    /**
     * 收货确认时间
     */
    @TableField("receive_confirm_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime receiveConfirmTime;

    /**
     * 退款时间
     */
    @TableField("refund_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime refundTime;

    /**
     * 退款方式：1-原路退回，2-余额退回
     */
    @TableField("refund_method")
    private Integer refundMethod;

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
