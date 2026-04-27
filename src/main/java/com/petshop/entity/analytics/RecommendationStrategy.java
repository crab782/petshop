package com.petshop.entity.analytics;

import com.baomidou.mybatisplus.annotation.FieldFill;
import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("recommendation_strategy")
public class RecommendationStrategy implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("strategy_name")
    private String strategyName;

    @TableField("strategy_code")
    private String strategyCode;

    @TableField("strategy_type")
    private String strategyType;

    @TableField("algorithm_type")
    private String algorithmType;

    @TableField("description")
    private String description;

    @TableField("config_json")
    private String configJson;

    @TableField("weight")
    private BigDecimal weight;

    @TableField("priority")
    private Integer priority;

    @TableField("status")
    private String status;

    @TableField("is_default")
    private Boolean isDefault;

    @TableField("target_segment_id")
    private Integer targetSegmentId;

    @TableField("apply_scene")
    private String applyScene;

    @TableField("min_score_threshold")
    private BigDecimal minScoreThreshold;

    @TableField("max_recommend_count")
    private Integer maxRecommendCount;

    @TableField("enable_diversity")
    private Boolean enableDiversity;

    @TableField("diversity_factor")
    private BigDecimal diversityFactor;

    @TableField("enable_fallback")
    private Boolean enableFallback;

    @TableField("fallback_strategy_id")
    private Integer fallbackStrategyId;

    @TableField("ab_test_enabled")
    private Boolean abTestEnabled;

    @TableField("ab_test_ratio")
    private BigDecimal abTestRatio;

    @TableField("created_by")
    private Integer createdBy;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
