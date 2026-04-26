package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("verification_code")
public class VerificationCode implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("order_id")
    private Integer orderId;

    @TableField("order_no")
    private String orderNo;

    @TableField("user_id")
    private Integer userId;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("verification_code")
    private String code;

    @TableField("status")
    private String status = "pending";

    @TableField("verified_at")
    private LocalDateTime verifiedAt;

    @TableField("verified_by")
    private Integer verifiedBy;

    @TableField("verification_remark")
    private String verificationRemark;

    @TableField("expires_at")
    private LocalDateTime expiresAt;

    @TableField("verification_type")
    private String verificationType;

    @TableField("extra_data")
    private String extraData;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
