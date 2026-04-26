package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 店铺员工考勤表
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("shop_employee_attendance")
public class ShopEmployeeAttendance implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("employee_id")
    private Long employeeId;

    @TableField("merchant_id")
    private Long merchantId;

    @TableField("attendance_date")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDateTime attendanceDate;

    @TableField("clock_in_time")
    private LocalDateTime clockInTime;

    @TableField("clock_out_time")
    private LocalDateTime clockOutTime;

    @TableField("work_hours")
    private Double workHours;

    @TableField("status")
    private String status;

    @TableField("remark")
    private String remark;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
