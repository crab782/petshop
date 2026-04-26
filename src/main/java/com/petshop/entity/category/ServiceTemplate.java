package com.petshop.entity.category;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("service_template")
public class ServiceTemplate implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("template_name")
    private String templateName;

    @TableField("category_id")
    private Integer categoryId;

    @TableField("description")
    private String description;

    @TableField("base_price")
    private BigDecimal basePrice;

    @TableField("base_duration")
    private Integer baseDuration;

    @TableField("template_type")
    private String templateType;

    @TableField("status")
    private String status;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
