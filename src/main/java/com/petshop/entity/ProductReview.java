package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;
import java.util.List;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("product_review")
public class ProductReview implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("user_id")
    private Integer userId;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("product_id")
    private Integer productId;

    @TableField("order_id")
    private Integer orderId;

    @TableField("order_item_id")
    private Integer orderItemId;

    @TableField("rating")
    private Integer rating;

    @TableField("content")
    private String content;

    @TableField("images")
    private String images;

    @TableField("video_url")
    private String videoUrl;

    @TableField("is_anonymous")
    private Boolean isAnonymous = false;

    @TableField("status")
    private String status = "pending";

    @TableField("reply_content")
    private String replyContent;

    @TableField("reply_time")
    private LocalDateTime replyTime;

    @TableField("reply_status")
    private String replyStatus = "pending";

    @TableField("explanation_content")
    private String explanationContent;

    @TableField("explanation_time")
    private LocalDateTime explanationTime;

    @TableField("helpful_count")
    private Integer helpfulCount = 0;

    @TableField("not_helpful_count")
    private Integer notHelpfulCount = 0;

    @TableField("audit_status")
    private String auditStatus = "pending";

    @TableField("audit_time")
    private LocalDateTime auditTime;

    @TableField("audit_reject_reason")
    private String auditRejectReason;

    @TableField("is_flagged")
    private Boolean isFlagged = false;

    @TableField("flag_reason")
    private String flagReason;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableField(exist = false)
    private User user;

    @TableField(exist = false)
    private Product product;

    @TableField(exist = false)
    private ProductOrder order;

    @TableField(exist = false)
    private List<ProductReviewTag> tags;
}
