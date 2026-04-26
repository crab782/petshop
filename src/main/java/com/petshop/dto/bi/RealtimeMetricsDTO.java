package com.petshop.dto.bi;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;

/**
 * 实时指标数据
 */
@Data
@Schema(description = "实时指标数据")
public class RealtimeMetricsDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    @Schema(description = "GMV(交易总额)")
    private BigDecimal gmv;

    @Schema(description = "订单数量")
    private Integer orderCount;

    @Schema(description = "活跃商家数")
    private Integer activeMerchants;

    @Schema(description = "用户留存率")
    private BigDecimal userRetention;

    @Schema(description = "支付金额")
    private BigDecimal paymentAmount;

    @Schema(description = "退款金额")
    private BigDecimal refundAmount;

    @Schema(description = "新增用户数")
    private Integer newUserCount;

    @Schema(description = "新增订单数")
    private Integer newOrderCount;

    @Schema(description = "转化率")
    private BigDecimal conversionRate;

    @Schema(description = "客单价")
    private BigDecimal averageOrderValue;

    @Schema(description = "数据时间戳")
    private Long timestamp;
}
