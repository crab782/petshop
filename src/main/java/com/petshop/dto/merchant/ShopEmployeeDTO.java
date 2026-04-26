package com.petshop.dto.merchant;

import lombok.Data;

import java.io.Serializable;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 店铺员工 DTO
 */
@Data
public class ShopEmployeeDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    /**
     * 员工 ID
     */
    private Integer id;

    /**
     * 店铺 ID
     */
    private Integer shopId;

    /**
     * 员工姓名
     */
    private String employeeName;

    /**
     * 员工头像
     */
    private String avatar;

    /**
     * 性别：male/female
     */
    private String gender;

    /**
     * 联系电话
     */
    private String phone;

    /**
     * 邮箱
     */
    private String email;

    /**
     * 身份证号
     */
    private String idCard;

    /**
     * 职位 ID
     */
    private Integer positionId;

    /**
     * 职位名称
     */
    private String positionName;

    /**
     * 入职日期
     */
    private LocalDate joinDate;

    /**
     * 离职日期
     */
    private LocalDate leaveDate;

    /**
     * 员工状态：active/inactive/resigned
     */
    private String status;

    /**
     * 基本工资
     */
    private Double baseSalary;

    /**
     * 绩效评分
     */
    private Double performanceScore;

    /**
     * 总出勤天数
     */
    private Integer totalAttendanceDays;

    /**
     * 迟到次数
     */
    private Integer lateCount;

    /**
     * 早退次数
     */
    private Integer earlyLeaveCount;

    /**
     * 请假次数
     */
    private Integer leaveCount;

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
