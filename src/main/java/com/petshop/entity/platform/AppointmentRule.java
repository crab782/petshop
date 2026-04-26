package com.petshop.entity.platform;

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
    private String status = "active";

    @TableField("created_by")
    private Integer createdBy;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public String getRuleName() { return ruleName; }
    public void setRuleName(String ruleName) { this.ruleName = ruleName; }
    public String getRuleType() { return ruleType; }
    public void setRuleType(String ruleType) { this.ruleType = ruleType; }
    public Integer getMinAdvanceTime() { return minAdvanceTime; }
    public void setMinAdvanceTime(Integer minAdvanceTime) { this.minAdvanceTime = minAdvanceTime; }
    public Integer getMaxAdvanceTime() { return maxAdvanceTime; }
    public void setMaxAdvanceTime(Integer maxAdvanceTime) { this.maxAdvanceTime = maxAdvanceTime; }
    public Integer getCancelDeadline() { return cancelDeadline; }
    public void setCancelDeadline(Integer cancelDeadline) { this.cancelDeadline = cancelDeadline; }
    public BigDecimal getCancelPenaltyRate() { return cancelPenaltyRate; }
    public void setCancelPenaltyRate(BigDecimal cancelPenaltyRate) { this.cancelPenaltyRate = cancelPenaltyRate; }
    public Integer getAutoConfirmTimeout() { return autoConfirmTimeout; }
    public void setAutoConfirmTimeout(Integer autoConfirmTimeout) { this.autoConfirmTimeout = autoConfirmTimeout; }
    public Integer getAutoCompleteTimeout() { return autoCompleteTimeout; }
    public void setAutoCompleteTimeout(Integer autoCompleteTimeout) { this.autoCompleteTimeout = autoCompleteTimeout; }
    public Integer getTimeSlotDuration() { return timeSlotDuration; }
    public void setTimeSlotDuration(Integer timeSlotDuration) { this.timeSlotDuration = timeSlotDuration; }
    public Integer getMaxAppointmentsPerSlot() { return maxAppointmentsPerSlot; }
    public void setMaxAppointmentsPerSlot(Integer maxAppointmentsPerSlot) { this.maxAppointmentsPerSlot = maxAppointmentsPerSlot; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Integer getCreatedBy() { return createdBy; }
    public void setCreatedBy(Integer createdBy) { this.createdBy = createdBy; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
