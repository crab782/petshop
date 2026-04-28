package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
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
@TableName("message_preference")
public class MessagePreference implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("user_id")
    private Long userId;

    @TableField("channels")
    private String channels;

    @TableField("types")
    private String types;

    @TableField("quiet_mode_start")
    private String quietModeStart;

    @TableField("quiet_mode_end")
    private String quietModeEnd;

    @TableField("email_enabled")
    private Boolean emailEnabled;

    @TableField("sms_enabled")
    private Boolean smsEnabled;

    @TableField("in_app_enabled")
    private Boolean inAppEnabled;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
