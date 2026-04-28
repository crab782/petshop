package com.petshop.entity.config;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 配置历史实体类
 * 用于记录配置项的所有变更历史，支持版本控制和回滚
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("config_history")
@Schema(description = "配置历史实体")
public class ConfigHistory implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Long id;

    /**
     * 配置项 ID
     */
    @TableField("config_id")
    @Schema(description = "配置项 ID")
    private Integer configId;

    /**
     * 配置键（冗余字段，便于查询）
     */
    @TableField("config_key")
    @Schema(description = "配置键（冗余字段，便于查询）")
    private String configKey;

    /**
     * 旧值
     */
    @TableField("old_value")
    @Schema(description = "旧值")
    private String oldValue;

    /**
     * 新值
     */
    @TableField("new_value")
    @Schema(description = "新值")
    private String newValue;

    /**
     * 变更类型：create/update/delete/rollback
     */
    @TableField("change_type")
    @Schema(description = "变更类型：create/update/delete/rollback")
    private String changeType;

    /**
     * 变更原因
     */
    @TableField("change_reason")
    @Schema(description = "变更原因")
    private String changeReason;

    /**
     * 变更来源：manual/import/api/system
     */
    @TableField("change_source")
    @Schema(description = "变更来源：manual/import/api/system")
    private String changeSource;

    /**
     * 版本号
     */
    @TableField("version")
    @Schema(description = "版本号")
    private Integer version;

    /**
     * 变更人 ID
     */
    @TableField("changed_by")
    @Schema(description = "变更人 ID")
    private Integer changedBy;

    /**
     * 变更人姓名（冗余字段）
     */
    @TableField("changed_by_name")
    @Schema(description = "变更人姓名（冗余字段）")
    private String changedByName;

    /**
     * 变更时间
     */
    @TableField(value = "changed_at", fill = FieldFill.INSERT)
    @Schema(description = "变更时间")
    private LocalDateTime changedAt;

    /**
     * 操作 IP
     */
    @TableField("ip_address")
    @Schema(description = "操作 IP")
    private String ipAddress;

    /**
     * 浏览器信息
     */
    @TableField("user_agent")
    @Schema(description = "浏览器信息")
    private String userAgent;

    /**
     * 回滚来源历史记录 ID
     */
    @TableField("rollback_from_id")
    @Schema(description = "回滚来源历史记录 ID")
    private Long rollbackFromId;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;
}
