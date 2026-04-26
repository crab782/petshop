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
@TableName("crm_user_profile")
public class CrmUserProfile implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("user_id")
    private Integer userId;

    @TableField("nickname")
    private String nickname;

    @TableField("gender")
    private String gender;

    @TableField("birthday")
    private LocalDateTime birthday;

    @TableField("avatar")
    private String avatar;

    @TableField("phone")
    private String phone;

    @TableField("email")
    private String email;

    @TableField("total_consumption")
    private BigDecimal totalConsumption;

    @TableField("order_count")
    private Integer orderCount;

    @TableField("last_order_time")
    private LocalDateTime lastOrderTime;

    @TableField("member_level")
    private String memberLevel;

    @TableField("points")
    private Integer points;

    @TableField("risk_level")
    private String riskLevel;

    @TableField("churn_risk")
    private String churnRisk;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
