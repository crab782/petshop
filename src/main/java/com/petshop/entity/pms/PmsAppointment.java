package com.petshop.entity.pms;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("pms_appointment")
public class PmsAppointment implements Serializable {
    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("user_id")
    private Integer userId;

    @TableField("pet_id")
    private Integer petId;

    @TableField("service_item_id")
    private Integer serviceItemId;

    @TableField("technician_id")
    private Integer technicianId;

    @TableField("appointment_no")
    private String appointmentNo;

    @TableField("appointment_date")
    private LocalDate appointmentDate;

    @TableField("appointment_time")
    private LocalTime appointmentTime;

    @TableField("duration")
    private Integer duration;

    @TableField("status")
    private String status = "pending";

    @TableField("source")
    private String source = "app";

    @TableField("channel")
    private String channel;

    @TableField("total_amount")
    private BigDecimal totalAmount;

    @TableField("deposit_amount")
    private BigDecimal depositAmount;

    @TableField("paid_amount")
    private BigDecimal paidAmount;

    @TableField("notes")
    private String notes;

    @TableField("user_requirements")
    private String userRequirements;

    @TableField("internal_notes")
    private String internalNotes;

    @TableField("reminder_sent")
    private Boolean reminderSent = false;

    @TableField("reminder_time")
    private LocalDateTime reminderTime;

    @TableField("completed_at")
    private LocalDateTime completedAt;

    @TableField("cancel_reason")
    private String cancelReason;

    @TableField("cancelled_at")
    private LocalDateTime cancelledAt;

    @TableField("escrow_status")
    private String escrowStatus;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableField(exist = false)
    private String username;

    @TableField(exist = false)
    private String userPhone;

    @TableField(exist = false)
    private String petName;

    @TableField(exist = false)
    private String serviceItemName;

    @TableField(exist = false)
    private String technicianName;
}
