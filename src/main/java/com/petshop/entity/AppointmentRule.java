package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 预约规则表
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("appointment_rule")
public class AppointmentRule implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("rule_name")
    private String ruleName;

    @TableField("rule_type")
    private String ruleType;

    @TableField("min_advance_time")
    private Integer minAdvanceTime;

    @TableField("max_advance_time")
    private Integer maxAdvanceTime;

    @TableField("cancel_deadline")
    private Integer cancelDeadline;

    @TableField("cancel_penalty_rate")
    private BigDecimal cancelPenaltyRate;

    @TableField("auto_confirm_timeout")
    private Integer autoConfirmTimeout;

    @TableField("auto_complete_timeout")
    private Integer autoCompleteTimeout;

    @TableField("time_slot_duration")
    private Integer timeSlotDuration;

    @TableField("max_appointments_per_slot")
    private Integer maxAppointmentsPerSlot;

    @TableField("status")
    private String status;

    @TableField("created_by")
    private Integer createdBy;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;
}
