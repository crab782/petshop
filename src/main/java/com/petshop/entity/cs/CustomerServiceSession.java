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
@TableName("customer_service_session")
public class CustomerServiceSession implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("session_no")
    private String sessionNo;

    @TableField("user_id")
    private Integer userId;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("agent_id")
    private Integer agentId;

    @TableField("channel")
    private String channel;

    @TableField("status")
    private String status;

    @TableField("priority")
    private Integer priority;

    @TableField("source")
    private String source;

    @TableField("queue_time")
    private LocalDateTime queueTime;

    @TableField("start_time")
    private LocalDateTime startTime;

    @TableField("end_time")
    private LocalDateTime endTime;

    @TableField("wait_duration")
    private Integer waitDuration;

    @TableField("service_duration")
    private Integer serviceDuration;

    @TableField("satisfaction_rating")
    private Integer satisfactionRating;

    @TableField("satisfaction_comment")
    private String satisfactionComment;

    @TableField("tags")
    private String tags;

    @TableField("last_message_time")
    private LocalDateTime lastMessageTime;

    @TableField("unread_count")
    private Integer unreadCount;

    @TableField("transfer_count")
    private Integer transferCount;

    @TableField("transfer_from")
    private Integer transferFrom;

    @TableField("transfer_to")
    private Integer transferTo;

    @TableField("transfer_reason")
    private String transferReason;

    @TableField("related_order_id")
    private Long relatedOrderId;

    @TableField("related_appointment_id")
    private Integer relatedAppointmentId;

    @TableField("related_complaint_id")
    private Long relatedComplaintId;

    @TableField("extra_data")
    private String extraData;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
