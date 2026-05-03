package com.petshop.entity.risk;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 敏感词库实体
 * 用于存储和管理敏感词库
 * 对应数据库表：risk_sensitive_word
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("risk_sensitive_word")
@Schema(description = "敏感词库")
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RiskSensitiveWord implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Long id;

    /**
     * 敏感词
     */
    @TableField("word")
    @Schema(description = "敏感词内容")
    private String word;

    /**
     * 敏感词分类
     */
    @TableField("category")
    @Schema(description = "敏感词分类：politics/pornography/violence/fraud/advertisement/abuse/other")
    private String category;

    /**
     * 敏感级别
     */
    @TableField("level")
    @Schema(description = "敏感级别：low/medium/high/critical")
    private String level;

    /**
     * 严重程度
     */
    @TableField("severity")
    @Schema(description = "严重程度：1-低, 2-中, 3-高")
    private Integer severity;

    /**
     * 命中次数
     */
    @TableField("hit_count")
    @Schema(description = "命中次数")
    private Integer hitCount;

    /**
     * 状态
     */
    @TableField("status")
    @Schema(description = "状态：enabled/disabled")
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
