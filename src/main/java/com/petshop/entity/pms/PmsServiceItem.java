package com.petshop.entity.pms;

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
@TableName("pms_service_item")
public class PmsServiceItem implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("category_id")
    private Integer categoryId;

    @TableField("name")
    private String name;

    @TableField("code")
    private String code;

    @TableField("description")
    private String description;

    @TableField("type")
    private String type;

    @TableField("duration")
    private Integer duration;

    @TableField("price")
    private BigDecimal price;

    @TableField("cost_price")
    private BigDecimal costPrice;

    @TableField("unit")
    private String unit;

    @TableField("status")
    private Integer status;

    @TableField("service_process_id")
    private Integer serviceProcessId;

    @TableField("standard_id")
    private Integer standardId;

    @TableField("sort_order")
    private Integer sortOrder;

    @TableField("is_popular")
    private Integer isPopular;

    @TableField("icon")
    private String icon;

    @TableField("images")
    private String images;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
