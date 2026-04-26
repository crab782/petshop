package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("adoption_application")
public class AdoptionApplication implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("user_id")
    private Integer userId;

    @TableField("pet_id")
    private Integer petId;

    @TableField("user_name")
    private String userName;

    @TableField("user_phone")
    private String userPhone;

    @TableField("user_email")
    private String userEmail;

    @TableField("user_address")
    private String userAddress;

    @TableField("housing_type")
    private String housingType;

    @TableField("has_other_pets")
    private Boolean hasOtherPets;

    @TableField("pet_experience")
    private String petExperience;

    @TableField("adoption_reason")
    private String adoptionReason;

    @TableField("care_plan")
    private String carePlan;

    @TableField("status")
    private String status = "pending";

    @TableField("review_notes")
    private String reviewNotes;

    @TableField("reviewed_by")
    private Integer reviewedBy;

    @TableField("reviewed_at")
    private LocalDateTime reviewedAt;

    @TableField("follow_up_status")
    private String followUpStatus = "pending";

    @TableField("follow_up_7d_status")
    private String followUp7dStatus = "pending";

    @TableField("follow_up_30d_status")
    private String followUp30dStatus = "pending";

    @TableField("follow_up_7d_reminder_time")
    private LocalDateTime followUp7dReminderTime;

    @TableField("follow_up_30d_reminder_time")
    private LocalDateTime followUp30dReminderTime;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableField(exist = false)
    private User user;

    @TableField(exist = false)
    private Product pet;

    @TableField(exist = false)
    private String petName;

    @TableField(exist = false)
    private String userNameForDisplay;
}
