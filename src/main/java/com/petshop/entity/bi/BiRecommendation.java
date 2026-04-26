package com.petshop.entity.bi;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("bi_recommendation")
public class BiRecommendation implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("recommendation_code")
    private String recommendationCode;

    @TableField("recommendation_type")
    private String recommendationType;

    @TableField("business_domain")
    private String businessDomain;

    @TableField("title")
    private String title;

    @TableField("content")
    private String content;

    @TableField("suggestion")
    private String suggestion;

    @TableField("priority")
    private Integer priority;

    @TableField("priority_level")
    private String priorityLevel;

    @TableField("expected_impact")
    private String expectedImpact;

    @TableField("implementation_difficulty")
    private String implementationDifficulty;

    @TableField("related_data")
    private String relatedData;

    @TableField(value = "generated_at", fill = FieldFill.INSERT)
    private LocalDateTime generatedAt;

    @TableField("expires_at")
    private LocalDateTime expiresAt;

    @TableField("status")
    private String status;

    @TableField("feedback")
    private String feedback;

    @TableField("feedback_at")
    private LocalDateTime feedbackAt;

    @TableField("adopted_at")
    private LocalDateTime adoptedAt;

    @TableField("adopted_by")
    private String adoptedBy;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
