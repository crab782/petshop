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
@TableName("customer_service_message")
public class CustomerServiceMessage implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("session_id")
    private Long sessionId;

    @TableField("message_no")
    private String messageNo;

    @TableField("sender_type")
    private String senderType;

    @TableField("sender_id")
    private Integer senderId;

    @TableField("sender_name")
    private String senderName;

    @TableField("sender_avatar")
    private String senderAvatar;

    @TableField("message_type")
    private String messageType;

    @TableField("content")
    private String content;

    @TableField("media_url")
    private String mediaUrl;

    @TableField("media_type")
    private String mediaType;

    @TableField("media_size")
    private Long mediaSize;

    @TableField("media_duration")
    private Integer mediaDuration;

    @TableField("thumbnail_url")
    private String thumbnailUrl;

    @TableField("file_name")
    private String fileName;

    @TableField("file_ext")
    private String fileExt;

    @TableField("is_read")
    private Boolean isRead;

    @TableField("read_time")
    private LocalDateTime readTime;

    @TableField("is_recalled")
    private Boolean isRecalled;

    @TableField("recall_time")
    private LocalDateTime recallTime;

    @TableField("reply_to_id")
    private Long replyToId;

    @TableField("extra_data")
    private String extraData;

    @TableField("ip_address")
    private String ipAddress;

    @TableField("user_agent")
    private String userAgent;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}
