package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 商户分层实体
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("merchant_tier")
public class MerchantTier implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    /**
     * 商户 ID
     */
    @TableField("merchant_id")
    private Integer merchantId;

    /**
     * 分层级别（1-5，1 为最低，5 为最高）
     */
    @TableField("tier_level")
    private Integer tierLevel;

    /**
     * 分层名称（如：普通商户、优质商户、金牌商户等）
     */
    @TableField("tier_name")
    private String tierName;

    /**
     * 分层图标 URL
     */
    @TableField("tier_icon")
    private String tierIcon;

    /**
     * 权益配置（JSON 格式）
     */
    @TableField("privilege_config")
    private String privilegeConfig;

    /**
     * 佣金比例（百分比，如 5.00 表示 5%）
     */
    @TableField("commission_rate")
    private BigDecimal commissionRate;

    /**
     * 服务费率（百分比，如 3.00 表示 3%）
     */
    @TableField("service_fee_rate")
    private BigDecimal serviceFeeRate;

    /**
     * 最低升级分数
     */
    @TableField("min_upgrade_score")
    private Integer minUpgradeScore;

    /**
     * 最低降级分数
     */
    @TableField("min_downgrade_score")
    private Integer minDowngradeScore;

    /**
     * 月 GMV（成交总额）
     */
    @TableField("monthly_gmv")
    private BigDecimal monthlyGmv;

    /**
     * 月订单数
     */
    @TableField("monthly_order_count")
    private Integer monthlyOrderCount;

    /**
     * 月投诉率（百分比）
     */
    @TableField("monthly_complaint_rate")
    private BigDecimal monthlyComplaintRate;

    /**
     * 平均服务评分
     */
    @TableField("average_service_score")
    private BigDecimal averageServiceScore;

    /**
     * 分层开始时间
     */
    @TableField("tier_start_time")
    private LocalDateTime tierStartTime;

    /**
     * 分层结束时间
     */
    @TableField("tier_end_time")
    private LocalDateTime tierEndTime;

    /**
     * 是否自动调整
     */
    @TableField("auto_adjust")
    private Boolean autoAdjust = true;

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

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public Integer getMerchantId() { return merchantId; }
    public void setMerchantId(Integer merchantId) { this.merchantId = merchantId; }
    public Integer getTierLevel() { return tierLevel; }
    public void setTierLevel(Integer tierLevel) { this.tierLevel = tierLevel; }
    public String getTierName() { return tierName; }
    public void setTierName(String tierName) { this.tierName = tierName; }
    public String getTierIcon() { return tierIcon; }
    public void setTierIcon(String tierIcon) { this.tierIcon = tierIcon; }
    public String getPrivilegeConfig() { return privilegeConfig; }
    public void setPrivilegeConfig(String privilegeConfig) { this.privilegeConfig = privilegeConfig; }
    public BigDecimal getCommissionRate() { return commissionRate; }
    public void setCommissionRate(BigDecimal commissionRate) { this.commissionRate = commissionRate; }
    public BigDecimal getServiceFeeRate() { return serviceFeeRate; }
    public void setServiceFeeRate(BigDecimal serviceFeeRate) { this.serviceFeeRate = serviceFeeRate; }
    public Integer getMinUpgradeScore() { return minUpgradeScore; }
    public void setMinUpgradeScore(Integer minUpgradeScore) { this.minUpgradeScore = minUpgradeScore; }
    public Integer getMinDowngradeScore() { return minDowngradeScore; }
    public void setMinDowngradeScore(Integer minDowngradeScore) { this.minDowngradeScore = minDowngradeScore; }
    public BigDecimal getMonthlyGmv() { return monthlyGmv; }
    public void setMonthlyGmv(BigDecimal monthlyGmv) { this.monthlyGmv = monthlyGmv; }
    public Integer getMonthlyOrderCount() { return monthlyOrderCount; }
    public void setMonthlyOrderCount(Integer monthlyOrderCount) { this.monthlyOrderCount = monthlyOrderCount; }
    public BigDecimal getMonthlyComplaintRate() { return monthlyComplaintRate; }
    public void setMonthlyComplaintRate(BigDecimal monthlyComplaintRate) { this.monthlyComplaintRate = monthlyComplaintRate; }
    public BigDecimal getAverageServiceScore() { return averageServiceScore; }
    public void setAverageServiceScore(BigDecimal averageServiceScore) { this.averageServiceScore = averageServiceScore; }
    public LocalDateTime getTierStartTime() { return tierStartTime; }
    public void setTierStartTime(LocalDateTime tierStartTime) { this.tierStartTime = tierStartTime; }
    public LocalDateTime getTierEndTime() { return tierEndTime; }
    public void setTierEndTime(LocalDateTime tierEndTime) { this.tierEndTime = tierEndTime; }
    public Boolean getAutoAdjust() { return autoAdjust; }
    public void setAutoAdjust(Boolean autoAdjust) { this.autoAdjust = autoAdjust; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
