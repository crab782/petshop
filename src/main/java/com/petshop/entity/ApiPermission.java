package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("api_permission")
public class ApiPermission {

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    private String permissionCode;

    private String permissionName;

    private String permissionGroup;

    private String apiPath;

    private String httpMethod;

    private String description;

    private Boolean isPublic;

    private Integer rateLimit;

    private Integer requiredLevel;

    private String status;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
