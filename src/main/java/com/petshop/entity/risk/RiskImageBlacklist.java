package com.petshop.entity.risk;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 图片审核黑名单实体
 * 用于存储和管理图片审核黑名单
 * 对应数据库表：risk_image_blacklist
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("risk_image_blacklist")
@Schema(description = "图片审核黑名单")
public class RiskImageBlacklist implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Long id;

    /**
     * 图片哈希值（MD5/SHA256）
     */
    @TableField("image_hash")
    @Schema(description = "图片哈希值")
    private String imageHash;

    /**
     * 图片 URL
     */
    @TableField("image_url")
    @Schema(description = "图片 URL")
    private String imageUrl;

    /**
     * 黑名单类型
     */
    @TableField("blacklist_type")
    @Schema(description = "黑名单类型：abuse/dirty_environment/illegal/fake/other")
    private String blacklistType;

    /**
     * 拉黑原因
     */
    @TableField("reason")
    @Schema(description = "拉黑原因")
    private String reason;

    /**
     * 实体类型
     */
    @TableField("entity_type")
    @Schema(description = "实体类型：user/merchant/product/service")
    private String entityType;

    /**
     * 实体 ID
     */
    @TableField("entity_id")
    @Schema(description = "实体 ID")
    private Integer entityId;

    /**
     * 操作人 ID
     */
    @TableField("operator_id")
    @Schema(description = "操作人 ID")
    private Integer operatorId;

    /**
     * 过期时间（NULL 为永久）
     */
    @TableField("expires_at")
    @Schema(description = "过期时间")
    private LocalDateTime expiresAt;

    /**
     * 状态
     */
    @TableField("status")
    @Schema(description = "状态：active/expired/removed")
    private String status;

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
