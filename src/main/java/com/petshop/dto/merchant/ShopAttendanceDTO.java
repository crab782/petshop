package com.petshop.dto.merchant;

import lombok.Data;

import java.io.Serializable;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

/**
 * 店铺考勤 DTO
 */
@Data
public class ShopAttendanceDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    /**
     * 考勤 ID
     */
    private Integer id;

    /**
     * 员工 ID
     */
    private Integer employeeId;

    /**
     * 员工姓名
     */
    private String employeeName;

    /**
     * 店铺 ID
     */
    private Integer shopId;

    /**
     * 考勤日期
     */
    private LocalDate attendanceDate;

    /**
     * 上班打卡时间
     */
    private LocalTime clockInTime;

    /**
     * 下班打卡时间
     */
    private LocalTime clockOutTime;

    /**
     * 工作时长（小时）
     */
    private Double workHours;

    /**
     * 考勤状态：normal/late/early_leave/absent/half_day
     */
    private String status;

    /**
     * 迟到时长（分钟）
     */
    private Integer lateMinutes;

    /**
     * 早退时长（分钟）
     */
    private Integer earlyLeaveMinutes;

    /**
     * 缺勤原因
     */
    private String absenceReason;

    /**
     * 备注
     */
    private String remark;

    /**
     * 创建时间
     */
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    private LocalDateTime updatedAt;
}
