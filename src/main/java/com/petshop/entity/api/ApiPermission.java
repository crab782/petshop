package com.petshop.entity.api;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * API权限实体类
 * 用于管理API访问权限
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("api_permission")
@Schema(description = "API权限")
public class ApiPermission implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键ID")
    private Integer id;

    /**
     * 应用ID
     */
    @TableField("app_id")
    @Schema(description = "应用ID")
    private Integer appId;

    /**
     * API资源路径
     */
    @TableField("api_path")
    @Schema(description = "API资源路径")
    private String apiPath;

    /**
     * API名称
     */
    @TableField("api_name")
    @Schema(description = "API名称")
    private String apiName;

    /**
     * 权限类型：read-只读，write-读写，admin-管理
     */
    @TableField("permission_type")
    @Schema(description = "权限类型：read-只读，write-读写，admin-管理")
    private String permissionType;

    /**
     * 是否启用
     */
    @TableField("enabled")
    @Schema(description = "是否启用")
    private Boolean enabled;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
