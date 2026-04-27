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
@TableName("product_review_image_audit")
public class ProductReviewImageAudit implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("review_id")
    private Integer reviewId;

    @TableField("image_url")
    private String imageUrl;

    @TableField("audit_status")
    private String auditStatus = "pending";

    @TableField("audit_result")
    private String auditResult;

    @TableField("reject_reason")
    private String rejectReason;

    @TableField("auditor_id")
    private Integer auditorId;

    @TableField("audited_at")
    private LocalDateTime auditedAt;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}
