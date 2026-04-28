package com.petshop.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * 营收汇总请求 DTO
 */
@Data
public class RevenueSummaryRequest {

    /**
     * 开始时间
     */
    @NotNull(message = "开始时间不能为空")
    private LocalDateTime startTime;

    /**
     * 结束时间
     */
    @NotNull(message = "结束时间不能为空")
    private LocalDateTime endTime;

    /**
     * 营收类型（可选）：1-服务订单佣金，2-商品订单佣金，3-广告收入，4-会员收入，5-其他收入
     */
    private Integer revenueType;

    /**
     * 商家 ID（可选）
     */
    private Long merchantId;

    /**
     * 结算状态（可选）：0-未结算，1-部分结算，2-已结算
     */
    private Integer settlementStatus;

    /**
     * 是否按类型分组统计
     */
    private Boolean groupByType;

    /**
     * 是否按商家分组统计
     */
    private Boolean groupByMerchant;

    /**
     * 是否按日期分组统计
     */
    private Boolean groupByDate;
}
