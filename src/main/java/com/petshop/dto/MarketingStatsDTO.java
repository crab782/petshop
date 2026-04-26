package com.petshop.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 营销统计 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MarketingStatsDTO {
    
    /**
     * 统计周期类型：day-按日，week-按周，month-按月，year-按年
     */
    private String periodType;
    
    /**
     * 统计开始时间
     */
    private LocalDateTime startTime;
    
    /**
     * 统计结束时间
     */
    private LocalDateTime endTime;
    
    /**
     * 营销活动总数
     */
    private Long totalCampaigns;
    
    /**
     * 进行中活动数
     */
    private Long activeCampaigns;
    
    /**
     * 已结束活动数
     */
    private Long completedCampaigns;
    
    /**
     * 活动总参与人数
     */
    private Long totalParticipants;
    
    /**
     * 活动总转化人数
     */
    private Long totalConversions;
    
    /**
     * 平均转化率（百分比）
     */
    private Double averageConversionRate;
    
    /**
     * 活动总投入成本
     */
    private BigDecimal totalCost;
    
    /**
     * 活动总收益
     */
    private BigDecimal totalRevenue;
    
    /**
     * 投资回报率（ROI）
     */
    private Double roi;
    
    /**
     * 优惠券发放总数
     */
    private Long totalCouponsIssued;
    
    /**
     * 优惠券领取总数
     */
    private Long totalCouponsClaimed;
    
    /**
     * 优惠券使用总数
     */
    private Long totalCouponsUsed;
    
    /**
     * 优惠券使用率（百分比）
     */
    private Double couponUsageRate;
    
    /**
     * 优惠券核销金额
     */
    private BigDecimal couponDiscountAmount;
    
    /**
     * 带动消费金额
     */
    private BigDecimal drivenRevenue;
    
    /**
     * 新增会员数
     */
    private Long newMembers;
    
    /**
     * 激活会员数（沉睡会员唤醒）
     */
    private Long reactivatedMembers;
    
    /**
     * 会员充值总额
     */
    private BigDecimal memberRechargeAmount;
    
    /**
     * 积分发放总数
     */
    private Long totalPointsIssued;
    
    /**
     * 积分消耗总数
     */
    private Long totalPointsConsumed;
    
    /**
     * 积分兑换次数
     */
    private Long pointsRedemptionCount;
    
    /**
     * 积分兑换金额
     */
    private BigDecimal pointsRedemptionAmount;
    
    /**
     * 营销活动触达人数
     */
    private Long totalReach;
    
    /**
     * 短信触达人数
     */
    private Long smsReach;
    
    /**
     * 邮件触达人数
     */
    private Long emailReach;
    
    /**
     * 微信触达人数
     */
    private Long wechatReach;
    
    /**
     * APP 推送触达人数
     */
    private Long pushReach;
    
    /**
     * 平均触达率（百分比）
     */
    private Double averageReachRate;
    
    /**
     * 活动点击率（百分比）
     */
    private Double clickThroughRate;
    
    /**
     * 活动分享次数
     */
    private Long totalShares;
    
    /**
     * 拉新人数（通过活动邀请新用户）
     */
    private Long newReferrals;
    
    /**
     * 拉新成功率（百分比）
     */
    private Double referralConversionRate;
    
    /**
     * 活动类型分布（JSON 格式）
     */
    private String campaignTypeDistribution;
    
    /**
     * 热门活动 Top 5（JSON 格式）
     */
    private String topCampaigns;
    
    /**
     * 活动效果趋势（JSON 格式）
     */
    private String campaignTrend;
}
