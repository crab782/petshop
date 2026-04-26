package com.petshop.entity.category;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("service_template_item")
public class ServiceTemplateItem implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("template_id")
    private Integer templateId;

    @TableField("item_name")
    private String itemName;

    @TableField("item_description")
    private String itemDescription;

    @TableField("price_adjustment")
    private BigDecimal priceAdjustment;

    @TableField("duration_adjustment")
    private Integer durationAdjustment;

    @TableField("is_optional")
    private Integer isOptional;

    @TableField("sort_order")
    private Integer sortOrder;

    @TableField("status")
    private String status;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
