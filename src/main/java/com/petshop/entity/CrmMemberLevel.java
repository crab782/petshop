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
@TableName("crm_member_level")
public class CrmMemberLevel implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("level_name")
    private String levelName;

    @TableField("level_code")
    private String levelCode;

    @TableField("min_points")
    private Integer minPoints;

    @TableField("max_points")
    private Integer maxPoints;

    @TableField("discount_rate")
    private BigDecimal discountRate;

    @TableField(exist = false)
    private Integer discount;

    @TableField("description")
    private String description;

    @TableField("icon")
    private String icon;

    @TableField("status")
    private String status = "active";

    @TableField("sort_order")
    private Integer sortOrder;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
