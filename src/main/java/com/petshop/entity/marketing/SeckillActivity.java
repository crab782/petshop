package com.petshop.entity.marketing;

import com.baomidou.mybatisplus.annotation.*;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 秒杀活动实体类
 * 用于平台级秒杀活动管理，支持商品和服务秒杀
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("marketing_seckill_activity")
public class SeckillActivity implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("activity_name")
    private String activityName;

    @TableField("activity_code")
    private String activityCode;

    @TableField("activity_type")
    private String activityType;

    @TableField("merchant_id")
    private Long merchantId;

    @TableField("product_id")
    private Long productId;

    @TableField("service_id")
    private Long serviceId;

    @TableField("sku_id")
    private Long skuId;

    @TableField("original_price")
    private BigDecimal originalPrice;

    @TableField("seckill_price")
    private BigDecimal seckillPrice;

    @TableField("total_quantity")
    private Integer totalQuantity;

    @TableField("total_stock")
    private Integer totalStock;

    @TableField("sold_quantity")
    private Integer soldQuantity;

    @TableField("locked_quantity")
    private Integer lockedQuantity;

    @TableField("per_limit")
    private Integer perLimit;

    @TableField("daily_limit")
    private Integer dailyLimit;

    @TableField("start_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime startTime;

    @TableField("end_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime endTime;

    @TableField("time_slot")
    private String timeSlot;

    @TableField("warm_up_start_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime warmUpStartTime;

    @TableField("status")
    private String status;

    @TableField("audit_status")
    private String auditStatus;

    @TableField("audit_remark")
    private String auditRemark;

    @TableField("anti_bot_enabled")
    private Boolean antiBotEnabled;

    @TableField("captcha_required")
    private Boolean captchaRequired;

    @TableField("queue_enabled")
    private Boolean queueEnabled;

    @TableField("stock_deduction_mode")
    private String stockDeductionMode;

    @TableField("description")
    private String description;

    @TableField("banner_image")
    private String bannerImage;

    @TableField("detail_images")
    private String detailImages;

    @TableField("sort_order")
    private Integer sortOrder;

    @TableField("recommend_weight")
    private Integer recommendWeight;

    @TableField(value = "created_by", fill = FieldFill.INSERT)
    private Long createdBy;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;

    @TableField("deleted")
    @TableLogic
    private Boolean deleted;
}
