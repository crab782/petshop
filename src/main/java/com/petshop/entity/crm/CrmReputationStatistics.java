package com.petshop.entity.crm;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("crm_reputation_statistics")
public class CrmReputationStatistics implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("stat_date")
    private LocalDate statDate;

    @TableField("total_reviews")
    private Integer totalReviews = 0;

    @TableField("positive_reviews")
    private Integer positiveReviews = 0;

    @TableField("neutral_reviews")
    private Integer neutralReviews = 0;

    @TableField("negative_reviews")
    private Integer negativeReviews = 0;

    @TableField("average_rating")
    private BigDecimal averageRating = BigDecimal.ZERO;

    @TableField("five_star_count")
    private Integer fiveStarCount = 0;

    @TableField("four_star_count")
    private Integer fourStarCount = 0;

    @TableField("three_star_count")
    private Integer threeStarCount = 0;

    @TableField("two_star_count")
    private Integer twoStarCount = 0;

    @TableField("one_star_count")
    private Integer oneStarCount = 0;

    @TableField("verified_reviews")
    private Integer verifiedReviews = 0;

    @TableField("incentivized_reviews")
    private Integer incentivizedReviews = 0;

    @TableField("total_incentive_amount")
    private BigDecimal totalIncentiveAmount = BigDecimal.ZERO;

    @TableField("reply_rate")
    private BigDecimal replyRate = BigDecimal.ZERO;

    @TableField("positive_rate")
    private BigDecimal positiveRate = BigDecimal.ZERO;

    @TableField("complaint_count")
    private Integer complaintCount = 0;

    @TableField("improvement_suggestions")
    private String improvementSuggestions;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableField(exist = false)
    private String merchantName;

    @TableField(exist = false)
    private BigDecimal ratingTrend;

    @TableField(exist = false)
    private BigDecimal positiveRateTrend;
}
