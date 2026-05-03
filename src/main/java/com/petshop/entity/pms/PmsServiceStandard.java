package com.petshop.entity.pms;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("pms_service_standard")
public class PmsServiceStandard implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("service_item_id")
    private Integer serviceItemId;

    @TableField("name")
    private String name;

    @TableField("description")
    private String description;

    @TableField("code")
    private String code;

    @TableField("standard_type")
    private String standardType;

    @TableField("content")
    private String content;

    @TableField("check_items")
    private String checkItems;

    @TableField("version")
    private String version;

    @TableField("status")
    private Integer status;

    @TableField("is_mandatory")
    private Integer isMandatory;

    @TableField("sort")
    private Integer sort;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
