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
@TableName("complaint_escalation")
public class ComplaintEscalation implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("escalation_no")
    private String escalationNo;

    @TableField("complaint_id")
    private Long complaintId;

    @TableField("from_level")
    private Integer fromLevel;

    @TableField("to_level")
    private Integer toLevel;

    @TableField("from_handler_id")
    private Integer fromHandlerId;

    @TableField("from_handler_name")
    private String fromHandlerName;

    @TableField("to_handler_id")
    private Integer toHandlerId;

    @TableField("to_handler_name")
    private String toHandlerName;

    @TableField("escalation_type")
    private String escalationType;

    @TableField("escalation_reason")
    private String escalationReason;

    @TableField("escalation_description")
    private String escalationDescription;

    @TableField("status")
    private String status;

    @TableField("approve_time")
    private LocalDateTime approveTime;

    @TableField("approver_id")
    private Integer approverId;

    @TableField("approver_name")
    private String approverName;

    @TableField("approve_result")
    private String approveResult;

    @TableField("approve_comment")
    private String approveComment;

    @TableField("sla_deadline")
    private LocalDateTime slaDeadline;

    @TableField("is_timeout")
    private Boolean isTimeout;

    @TableField("timeout_duration")
    private Integer timeoutDuration;

    @TableField("notify_sent")
    private Boolean notifySent;

    @TableField("notify_time")
    private LocalDateTime notifyTime;

    @TableField("extra_data")
    private String extraData;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
