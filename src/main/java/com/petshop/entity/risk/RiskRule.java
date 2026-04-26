package com.petshop.entity.risk;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 风控规则实体
 * 用于记录风控规则配置
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("risk_rule")
@Schema(description = "风控规则")
public class RiskRule implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 规则编码
     */
    @TableField("rule_code")
    @Schema(description = "规则编码")
    private String ruleCode;

    /**
     * 规则名称
     */
    @TableField("rule_name")
    @Schema(description = "规则名称")
    private String ruleName;

    /**
     * 规则类型
     */
    @TableField("rule_type")
    @Schema(description = "规则类型：transaction/content/qualification/data/security")
    private String ruleType;

    /**
     * 规则表达式
     */
    @TableField("expression")
    @Schema(description = "规则表达式")
    private String expression;

    /**
     * 执行动作
     */
    @TableField("action")
    @Schema(description = "执行动作：block/warn/notify/review/log")
    private String action;

    /**
     * 优先级
     */
    @TableField("priority")
    @Schema(description = "优先级：1-10，1 最高")
    private Integer priority;

    /**
     * 阈值
     */
    @TableField("threshold")
    @Schema(description = "阈值")
    private BigDecimal threshold;

    /**
     * 是否启用
     */
    @TableField("enabled")
    @Schema(description = "是否启用")
    private Boolean enabled;

    /**
     * 规则描述
     */
    @TableField("description")
    @Schema(description = "规则描述")
    private String description;

    /**
     * 版本号
     */
    @TableField("version")
    @Schema(description = "版本号")
    private String version;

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
     * 更新时间
     */
    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
