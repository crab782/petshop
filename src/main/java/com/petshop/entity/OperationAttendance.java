package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("operation_attendance")
public class OperationAttendance implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("user_id")
    private Integer userId;

    @TableField("attendance_date")
    private LocalDate attendanceDate;

    @TableField("clock_in_time")
    private LocalDateTime clockInTime;

    @TableField("clock_out_time")
    private LocalDateTime clockOutTime;

    @TableField("work_hours")
    private BigDecimal workHours;

    @TableField("attendance_status")
    private String attendanceStatus;

    @TableField("location")
    private String location;

    @TableField("remark")
    private String remark;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableField(exist = false)
    private OperationUser user;
}
