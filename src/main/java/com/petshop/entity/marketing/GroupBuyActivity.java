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
 * 拼团活动实体类
 * 用于平台级拼团活动管理，支持多人成团优惠
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("marketing_group_buy_activity")
public class GroupBuyActivity implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("activity_name")
    private String activityName;

    @TableField("activity_code")
    private String activityCode;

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

    @TableField("group_price")
    private BigDecimal groupPrice;

    @TableField("group_size")
    private Integer groupSize;

    @TableField("min_group_size")
    private Integer minGroupSize;

    @TableField("total_quantity")
    private Integer totalQuantity;

    @TableField("sold_quantity")
    private Integer soldQuantity;

    @TableField("per_limit")
    private Integer perLimit;

    @TableField("group_valid_hours")
    private Integer groupValidHours;

    @TableField("start_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime startTime;

    @TableField("end_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime endTime;

    @TableField("status")
    private String status;

    @TableField("audit_status")
    private String auditStatus;

    @TableField("audit_remark")
    private String auditRemark;

    @TableField("group_type")
    private String groupType;

    @TableField("allow_single_buy")
    private Boolean allowSingleBuy;

    @TableField("single_buy_price")
    private BigDecimal singleBuyPrice;

    @TableField("virtual_group_enabled")
    private Boolean virtualGroupEnabled;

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

    @TableField("joined_count")
    private Integer joinedCount;

    @TableField("success_count")
    private Integer successCount;
}
