package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.petshop.enums.MessageChannel;
import com.petshop.enums.MessagePriority;
import com.petshop.enums.MessageStatus;
import com.petshop.enums.MessageType;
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
@TableName("message")
public class Message implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("user_id")
    private Long userId;

    @TableField("title")
    private String title;

    @TableField("content")
    private String content;

    @TableField("type")
    private String type;

    @TableField("channel")
    private String channel;

    @TableField("status")
    private String status;

    @TableField("is_read")
    private Boolean isRead;

    @TableField("priority")
    private Integer priority;

    @TableField("template_id")
    private Long templateId;

    @TableField("template_vars")
    private String templateVars;

    @TableField("related_type")
    private String relatedType;

    @TableField("related_id")
    private Long relatedId;

    @TableField("retry_count")
    private Integer retryCount;

    @TableField("max_retry")
    private Integer maxRetry;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    public MessageType getTypeEnum() {
        return MessageType.fromCode(this.type);
    }

    public void setTypeEnum(MessageType type) {
        this.type = type.getCode();
    }

    public MessageChannel getChannelEnum() {
        return MessageChannel.fromCode(this.channel);
    }

    public void setChannelEnum(MessageChannel channel) {
        this.channel = channel.getCode();
    }

    public MessageStatus getStatusEnum() {
        return MessageStatus.fromCode(this.status);
    }

    public void setStatusEnum(MessageStatus status) {
        this.status = status.getCode();
    }

    public MessagePriority getPriorityEnum() {
        return MessagePriority.fromLevel(this.priority != null ? this.priority : 2);
    }

    public void setPriorityEnum(MessagePriority priority) {
        this.priority = priority.getLevel();
    }
}
