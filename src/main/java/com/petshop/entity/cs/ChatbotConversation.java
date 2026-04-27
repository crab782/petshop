package com.petshop.entity.cs;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;
import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("chatbot_conversation")
public class ChatbotConversation implements Serializable {
    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("user_id")
    private Integer userId;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("session_id")
    private String sessionId;

    @TableField("user_message")
    private String userMessage;

    @TableField("bot_message")
    private String botMessage;

    @TableField("matched_knowledge_id")
    private Long matchedKnowledgeId;

    @TableField("confidence")
    private BigDecimal confidence;

    @TableField("is_helpful")
    private Boolean isHelpful;

    @TableField("is_transferred")
    private Boolean isTransferred;

    @TableField("transfer_reason")
    private String transferReason;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}
