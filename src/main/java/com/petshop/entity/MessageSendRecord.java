package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.petshop.enums.SendStatus;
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
@TableName("message_send_record")
public class MessageSendRecord implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("message_id")
    private Long messageId;

    @TableField("channel")
    private String channel;

    @TableField("status")
    private String status;

    @TableField(exist = false)
    private SendStatus statusEnum;

    @TableField("receiver")
    private String receiver;

    @TableField("send_time")
    private LocalDateTime sendTime;

    @TableField("delivered_time")
    private LocalDateTime deliveredTime;

    @TableField("error_msg")
    private String errorMsg;

    @TableField("retry_count")
    private Integer retryCount;

    @TableField("max_retry")
    private Integer maxRetry;

    @TableField("next_retry_time")
    private LocalDateTime nextRetryTime;

    @TableField("external_id")
    private String externalId;

    @TableField("callback_data")
    private String callbackData;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    public SendStatus getStatusEnum() {
        return SendStatus.fromCode(this.status);
    }

    public void setStatusEnum(SendStatus status) {
        this.status = status.getCode();
    }
}
