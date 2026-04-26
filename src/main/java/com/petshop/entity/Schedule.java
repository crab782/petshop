package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("schedule")
public class Schedule implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("service_id")
    private Integer serviceId;

    @TableField("schedule_date")
    private LocalDate scheduleDate;

    @TableField("total_slots")
    private Integer totalSlots;

    @TableField("available_slots")
    private Integer availableSlots;

    @TableField("status")
    private String status = "available";

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableField(exist = false)
    private String merchantName;

    @TableField(exist = false)
    private String serviceName;

    @TableField(exist = false)
    private Merchant merchant;

    @TableField(exist = false)
    private PetService service;

    @TableField(exist = false)
    private List<TimeSlot> timeSlots;
}
