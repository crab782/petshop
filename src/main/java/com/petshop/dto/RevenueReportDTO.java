package com.petshop.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 营收报表 DTO
 */
@Data
public class RevenueReportDTO {

    /**
     * 报表周期
     */
    private String period;

    /**
     * 周期开始时间
     */
    private LocalDateTime periodStartTime;

    /**
     * 周期结束时间
     */
    private LocalDateTime periodEndTime;

    /**
     * 总营收金额
     */
    private BigDecimal totalRevenue;

    /**
     * 服务订单佣金收入
     */
    private BigDecimal serviceCommissionRevenue;

    /**
     * 商品订单佣金收入
     */
    private BigDecimal productCommissionRevenue;

    /**
     * 广告收入
     */
    private BigDecimal advertisingRevenue;

    /**
     * 会员收入
     */
    private BigDecimal membershipRevenue;

    /**
     * 其他收入
     */
    private BigDecimal otherRevenue;

    /**
     * 总订单金额
     */
    private BigDecimal totalOrderAmount;

    /**
     * 服务订单数量
     */
    private Integer serviceOrderCount;

    /**
     * 商品订单数量
     */
    private Integer productOrderCount;

    /**
     * 总退款金额
     */
    private BigDecimal totalRefundAmount;

    /**
     * 退款订单数量
     */
    private Integer refundOrderCount;

    /**
     * 活跃商家数量
     */
    private Integer activeMerchantCount;

    /**
     * 环比增长率
     */
    private BigDecimal growthRate;

    /**
     * 同比增长率
     */
    private BigDecimal yoyGrowthRate;

    /**
     * 按类型分组数据
     */
    private List<TypeRevenueDTO> revenueByType;

    /**
     * 按日期分组数据
     */
    private List<DailyRevenueDTO> revenueByDate;

    /**
     * 按商家分组数据
     */
    private List<MerchantRevenueDTO> revenueByMerchant;

    /**
     * 生成时间
     */
    private LocalDateTime generatedTime;

    /**
     * 按类型营收 DTO
     */
    @Data
    public static class TypeRevenueDTO {
        private Integer revenueType;
        private String revenueTypeName;
        private BigDecimal amount;
        private BigDecimal percentage;
        private Integer orderCount;
    }

    /**
     * 按日期营收 DTO
     */
    @Data
    public static class DailyRevenueDTO {
        private String date;
        private BigDecimal amount;
        private Integer orderCount;
        private BigDecimal refundAmount;
    }

    /**
     * 按商家营收 DTO
     */
    @Data
    public static class MerchantRevenueDTO {
        private Long merchantId;
        private String merchantName;
        private BigDecimal amount;
        private Integer orderCount;
        private BigDecimal commissionAmount;
    }
}
