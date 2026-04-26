package com.petshop.dto.merchant;

import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 店铺薪资 DTO
 */
@Data
public class ShopSalaryDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    /**
     * 薪资 ID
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
     * 薪资月份
     */
    private LocalDate salaryMonth;

    /**
     * 基本工资
     */
    private BigDecimal baseSalary;

    /**
     * 绩效奖金
     */
    private BigDecimal performanceBonus;

    /**
     * 提成金额
     */
    private BigDecimal commission;

    /**
     * 加班费
     */
    private BigDecimal overtimePay;

    /**
     * 补贴
     */
    private BigDecimal subsidy;

    /**
     * 扣款
     */
    private BigDecimal deduction;

    /**
     * 社保
     */
    private BigDecimal socialInsurance;

    /**
     * 公积金
     */
    private BigDecimal housingFund;

    /**
     * 个人所得税
     */
    private BigDecimal tax;

    /**
     * 实发工资
     */
    private BigDecimal netSalary;

    /**
     * 出勤天数
     */
    private Integer attendanceDays;

    /**
     * 应出勤天数
     */
    private Integer shouldAttendanceDays;

    /**
     * 迟到次数
     */
    private Integer lateCount;

    /**
     * 早退次数
     */
    private Integer earlyLeaveCount;

    /**
     * 请假天数
     */
    private Integer leaveDays;

    /**
     * 加班时长（小时）
     */
    private Double overtimeHours;

    /**
     * 发放状态：pending/paid
     */
    private String status;

    /**
     * 发放时间
     */
    private LocalDateTime paidAt;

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
