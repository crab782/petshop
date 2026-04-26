package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("platform_survey_response")
public class PlatformSurveyResponse implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("survey_id")
    private Integer surveyId;

    @TableField("user_id")
    private Integer userId;

    @TableField("appointment_id")
    private Integer appointmentId;

    @TableField("product_order_id")
    private Integer productOrderId;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("answers")
    private String answers;

    @TableField("overall_score")
    private BigDecimal overallScore;

    @TableField("satisfaction_level")
    private String satisfactionLevel;

    @TableField("suggestions")
    private String suggestions;

    @TableField("is_anonymous")
    private Boolean isAnonymous;

    @TableField("reward_points_awarded")
    private Boolean rewardPointsAwarded;

    @TableField("reward_coupon_awarded")
    private Boolean rewardCouponAwarded;

    @TableField("ip_address")
    private String ipAddress;

    @TableField("device_info")
    private String deviceInfo;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}
