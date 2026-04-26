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
 * 平台营收表
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("platform_revenue")
public class PlatformRevenue implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 营收 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 营收日期
     */
    @TableField("revenue_date")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDateTime revenueDate;

    /**
     * 营收类型：1-服务订单佣金，2-商品订单佣金，3-广告收入，4-会员收入，5-其他收入
     */
    @TableField("revenue_type")
    private Integer revenueType;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Long merchantId;

    /**
     * 订单 ID（服务订单或商品订单）
     */
    @TableField("order_id")
    private Long orderId;

    /**
     * 订单类型：1-服务订单，2-商品订单
     */
    @TableField("order_type")
    private Integer orderType;

    /**
     * 订单金额
     */
    @TableField("order_amount")
    private BigDecimal orderAmount;

    /**
     * 佣金比例（百分比）
     */
    @TableField("commission_rate")
    private BigDecimal commissionRate;

    /**
     * 佣金金额
     */
    @TableField("commission_amount")
    private BigDecimal commissionAmount;

    /**
     * 退款金额
     */
    @TableField("refund_amount")
    private BigDecimal refundAmount;

    /**
     * 实际营收金额
     */
    @TableField("actual_revenue")
    private BigDecimal actualRevenue;

    /**
     * 支付状态：0-未结算，1-部分结算，2-已结算
     */
    @TableField("settlement_status")
    private Integer settlementStatus;

    /**
     * 结算时间
     */
    @TableField("settlement_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime settlementTime;

    /**
     * 结算周期：1-日结，2-周结，3-月结
     */
    @TableField("settlement_cycle")
    private Integer settlementCycle;

    /**
     * 结算批次号
     */
    @TableField("settlement_batch_no")
    private String settlementBatchNo;

    /**
     * 支付方式：1-银行转账，2-在线支付
     */
    @TableField("payment_method")
    private Integer paymentMethod;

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
