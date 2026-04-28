package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("chatbot_log")
public class ChatbotLog implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("user_id")
    private Long userId;

    @TableField("session_id")
    private String sessionId;

    @TableField("question")
    private String question;

    @TableField("intent")
    private String intent;

    @TableField("intent_confidence")
    private Double intentConfidence;

    @TableField("response")
    private String response;

    @TableField("query_result")
    private String queryResult;

    @TableField("is_escalated")
    private Boolean isEscalated;

    @TableField("attempt_count")
    private Integer attemptCount;

    @TableField("status")
    private String status;

    @TableField("feedback")
    private String feedback;

    @TableField("feedback_rating")
    private Integer feedbackRating;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
