package com.petshop.entity.crm;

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
@TableName("crm_reputation_review")
public class CrmReputationReview implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("review_id")
    private Integer reviewId;

    @TableField("user_id")
    private Integer userId;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("service_id")
    private Integer serviceId;

    @TableField("appointment_id")
    private Integer appointmentId;

    @TableField("rating")
    private Integer rating;

    @TableField("comment")
    private String comment;

    @TableField("reply_content")
    private String replyContent;

    @TableField("reply_time")
    private LocalDateTime replyTime;

    @TableField("verify_status")
    private String verifyStatus = "pending";

    @TableField("verify_remark")
    private String verifyRemark;

    @TableField("verified_by")
    private Integer verifiedBy;

    @TableField("verified_at")
    private LocalDateTime verifiedAt;

    @TableField("is_incentivized")
    private Boolean isIncentivized = false;

    @TableField("incentive_id")
    private Integer incentiveId;

    @TableField("incentive_amount")
    private BigDecimal incentiveAmount;

    @TableField("is_deleted")
    private Boolean isDeleted = false;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableField(exist = false)
    private String username;

    @TableField(exist = false)
    private String userAvatar;

    @TableField(exist = false)
    private String merchantName;

    @TableField(exist = false)
    private String serviceName;

    @TableField(exist = false)
    private String verifyStatusName;
}
