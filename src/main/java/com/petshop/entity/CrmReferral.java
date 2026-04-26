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
@TableName("crm_referral")
public class CrmReferral implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("referrer_id")
    private Integer referrerId;

    @TableField("referrer_type")
    private String referrerType;

    @TableField("referee_id")
    private Integer refereeId;

    @TableField("referee_type")
    private String refereeType;

    @TableField("referral_code")
    private String referralCode;

    @TableField("referral_type")
    private String referralType;

    @TableField("status")
    private String status = "pending";

    @TableField("referrer_reward")
    private BigDecimal referrerReward;

    @TableField("referee_reward")
    private BigDecimal refereeReward;

    @TableField("reward_type")
    private String rewardType;

    @TableField("related_order_id")
    private Integer relatedOrderId;

    @TableField("remark")
    private String remark;

    @TableField("processed_at")
    private LocalDateTime processedAt;

    @TableField("processed_by")
    private Integer processedBy;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableField(exist = false)
    private User referrerUser;

    @TableField(exist = false)
    private User refereeUser;

    @TableField(exist = false)
    private ProductOrder order;

    @TableField(exist = false)
    private Admin processor;
}
