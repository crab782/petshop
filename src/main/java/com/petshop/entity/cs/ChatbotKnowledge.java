package com.petshop.entity.cs;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("chatbot_knowledge")
public class ChatbotKnowledge implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("knowledge_no")
    private String knowledgeNo;

    @TableField("category_id")
    private Long categoryId;

    @TableField("category_path")
    private String categoryPath;

    @TableField("question")
    private String question;

    @TableField("question_keywords")
    private String questionKeywords;

    @TableField("question_patterns")
    private String questionPatterns;

    @TableField("answer")
    private String answer;

    @TableField("answer_type")
    private String answerType;

    @TableField("answer_rich")
    private String answerRich;

    @TableField("related_questions")
    private String relatedQuestions;

    @TableField("synonyms")
    private String synonyms;

    @TableField("intent_tags")
    private String intentTags;

    @TableField("entity_tags")
    private String entityTags;

    @TableField("priority")
    private Integer priority;

    @TableField("match_type")
    private String matchType;

    @TableField("match_score_threshold")
    private Double matchScoreThreshold;

    @TableField("hit_count")
    private Integer hitCount;

    @TableField("useful_count")
    private Integer usefulCount;

    @TableField("not_useful_count")
    private Integer notUsefulCount;

    @TableField("accuracy_rate")
    private Double accuracyRate;

    @TableField("last_hit_time")
    private LocalDateTime lastHitTime;

    @TableField("effective_start_time")
    private LocalDateTime effectiveStartTime;

    @TableField("effective_end_time")
    private LocalDateTime effectiveEndTime;

    @TableField("status")
    private String status;

    @TableField("source")
    private String source;

    @TableField("creator_id")
    private Integer creatorId;

    @TableField("creator_name")
    private String creatorName;

    @TableField("auditor_id")
    private Integer auditorId;

    @TableField("auditor_name")
    private String auditorName;

    @TableField("audit_time")
    private LocalDateTime auditTime;

    @TableField("audit_comment")
    private String auditComment;

    @TableField("version")
    private Integer version;

    @TableField("tags")
    private String tags;

    @TableField("extra_data")
    private String extraData;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
