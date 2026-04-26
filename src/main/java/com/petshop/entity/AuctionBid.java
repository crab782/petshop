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
@TableName("auction_bid")
public class AuctionBid implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("product_id")
    private Integer productId;

    @TableField("user_id")
    private Integer userId;

    @TableField("bid_amount")
    private BigDecimal bidAmount;

    @TableField("is_highest")
    private Boolean isHighest = false;

    @TableField("status")
    private String status = "active";

    @TableField("is_winner")
    private Boolean isWinner = false;

    @TableField("order_id")
    private Integer orderId;

    @TableField("notification_sent")
    private Boolean notificationSent = false;

    @TableField("payment_deadline")
    private LocalDateTime paymentDeadline;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableField(exist = false)
    private User user;

    @TableField(exist = false)
    private Product product;

    @TableField(exist = false)
    private String userName;
}
