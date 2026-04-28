package com.petshop.entity.config;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 配置项实体类
 * 用于管理系统配置项信息
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("config_item")
@Schema(description = "配置项实体")
public class ConfigItem implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 配置 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "配置 ID")
    private Integer id;

    /**
     * 配置键（唯一标识）
     */
    @TableField("config_key")
    @Schema(description = "配置键（唯一标识）")
    private String configKey;

    /**
     * 配置值
     */
    @TableField("config_value")
    @Schema(description = "配置值")
    private String configValue;

    /**
     * 配置名称
     */
    @TableField("config_name")
    @Schema(description = "配置名称")
    private String configName;

    /**
     * 配置描述
     */
    @TableField("description")
    @Schema(description = "配置描述")
    private String description;

    /**
     * 配置分组
     */
    @TableField("config_group")
    @Schema(description = "配置分组")
    private String configGroup;

    /**
     * 配置类型：string/number/boolean/json/date/datetime/enum
     */
    @TableField("config_type")
    @Schema(description = "配置类型：string/number/boolean/json/date/datetime/enum")
    private String configType;

    /**
     * 默认值
     */
    @TableField("default_value")
    @Schema(description = "默认值")
    private String defaultValue;

    /**
     * 是否加密：0-否，1-是
     */
    @TableField("is_encrypted")
    @Schema(description = "是否加密：0-否，1-是")
    private Integer isEncrypted;

    /**
     * 是否启用：0-禁用，1-启用
     */
    @TableField("is_enabled")
    @Schema(description = "是否启用：0-禁用，1-启用")
    private Integer isEnabled;

    /**
     * 是否只读：0-否，1-是
     */
    @TableField("is_readonly")
    @Schema(description = "是否只读：0-否，1-是")
    private Integer isReadonly;

    /**
     * 是否需要审核：0-否，1-是
     */
    @TableField("need_audit")
    @Schema(description = "是否需要审核：0-否，1-是")
    private Integer needAudit;

    /**
     * 排序号
     */
    @TableField("sort_order")
    @Schema(description = "排序号")
    private Integer sortOrder;

    /**
     * 验证规则（JSON 格式）
     */
    @TableField("validation_rule")
    @Schema(description = "验证规则（JSON 格式）")
    private String validationRule;

    /**
     * 可选值列表（JSON 数组，用于枚举类型）
     */
    @TableField("options")
    @Schema(description = "可选值列表（JSON 数组，用于枚举类型）")
    private String options;

    /**
     * 扩展信息（JSON 格式）
     */
    @TableField("extra_data")
    @Schema(description = "扩展信息（JSON 格式）")
    private String extraData;

    /**
     * 创建人 ID
     */
    @TableField("created_by")
    @Schema(description = "创建人 ID")
    private Integer createdBy;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    /**
     * 更新人 ID
     */
    @TableField("updated_by")
    @Schema(description = "更新人 ID")
    private Integer updatedBy;

    /**
     * 更新时间
     */
    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;

    /**
     * 备注
     */
    @TableField("remark")
    @Schema(description = "备注")
    private String remark;
}
