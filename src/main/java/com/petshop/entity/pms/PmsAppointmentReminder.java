package com.petshop.entity.pms;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("pms_appointment_reminder")
public class PmsAppointmentReminder implements Serializable {
    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("appointment_id")
    private Integer appointmentId;

    @TableField("reminder_type")
    private String reminderType;

    @TableField("reminder_time")
    private LocalDateTime reminderTime;

    @TableField("reminder_content")
    private String reminderContent;

    @TableField("send_status")
    private String sendStatus = "pending";

    @TableField("recipient_phone")
    private String recipientPhone;

    @TableField("recipient_name")
    private String recipientName;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
