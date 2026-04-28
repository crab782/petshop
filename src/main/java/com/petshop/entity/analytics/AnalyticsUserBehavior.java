package com.petshop.entity.analytics;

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
@TableName("analytics_user_behavior")
public class AnalyticsUserBehavior implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("user_id")
    private Long userId;

    @TableField("behavior_date")
    private LocalDate behaviorDate;

    @TableField("page_views")
    private Integer pageViews;

    @TableField("unique_page_views")
    private Integer uniquePageViews;

    @TableField("session_count")
    private Integer sessionCount;

    @TableField("avg_session_duration")
    private Integer avgSessionDuration;

    @TableField("bounce_rate")
    private BigDecimal bounceRate;

    @TableField("login_count")
    private Integer loginCount;

    @TableField("search_count")
    private Integer searchCount;

    @TableField("favorite_count")
    private Integer favoriteCount;

    @TableField("cart_count")
    private Integer cartCount;

    @TableField("order_count")
    private Integer orderCount;

    @TableField("order_amount")
    private BigDecimal orderAmount;

    @TableField("service_book_count")
    private Integer serviceBookCount;

    @TableField("devices")
    private String devices;

    @TableField("channels")
    private String channels;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
