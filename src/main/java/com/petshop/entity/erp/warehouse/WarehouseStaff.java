package com.petshop.entity.erp.warehouse;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 仓储人员实体
 * 用于记录仓库工作人员信息
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("erp_warehouse_staff")
public class WarehouseStaff implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 人员 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Integer merchantId;

    /**
     * 员工编号
     */
    @TableField("staff_code")
    private String staffCode;

    /**
     * 姓名
     */
    @TableField("staff_name")
    private String staffName;

    /**
     * 性别：male-男/female-女
     */
    @TableField("gender")
    private String gender;

    /**
     * 出生日期
     */
    @TableField("birth_date")
    private LocalDateTime birthDate;

    /**
     * 年龄
     */
    @TableField("age")
    private Integer age;

    /**
     * 身份证号
     */
    @TableField("id_card")
    private String idCard;

    /**
     * 手机号码
     */
    @TableField("phone")
    private String phone;

    /**
     * 邮箱
     */
    @TableField("email")
    private String email;

    /**
     * 紧急联系人
     */
    @TableField("emergency_contact")
    private String emergencyContact;

    /**
     * 紧急联系人电话
     */
    @TableField("emergency_phone")
    private String emergencyPhone;

    /**
     * 家庭住址
     */
    @TableField("address")
    private String address;

    /**
     * 入职日期
     */
    @TableField("hire_date")
    private LocalDateTime hireDate;

    /**
     * 离职日期
     */
    @TableField("resignation_date")
    private LocalDateTime resignationDate;

    /**
     * 离职原因
     */
    @TableField("resignation_reason")
    private String resignationReason;

    /**
     * 员工状态：active-在职/leave-请假/resigned-已离职/suspended-停职
     */
    @TableField("status")
    private String status;

    /**
     * 职位：manager-经理/supervisor-主管/team_leader-组长/worker-员工/intern-实习生
     */
    @TableField("position")
    private String position;

    /**
     * 职位级别
     */
    @TableField("position_level")
    private String positionLevel;

    /**
     * 所属部门
     */
    @TableField("department")
    private String department;

    /**
     * 所属仓库 ID
     */
    @TableField("warehouse_id")
    private Integer warehouseId;

    /**
     * 所属仓库名称
     */
    @TableField("warehouse_name")
    private String warehouseName;

    /**
     * 所属库区 ID
     */
    @TableField("zone_id")
    private Integer zoneId;

    /**
     * 所属库区名称
     */
    @TableField("zone_name")
    private String zoneName;

    /**
     * 直接上级 ID
     */
    @TableField("supervisor_id")
    private Integer supervisorId;

    /**
     * 直接上级姓名
     */
    @TableField("supervisor_name")
    private String supervisorName;

    /**
     * 工种：storage-保管员/picker-拣货员/packer-打包员/forklift-叉车员/checker-验收员/tally-理货员/security-安保员
     */
    @TableField("job_type")
    private String jobType;

    /**
     * 工作职责
     */
    @TableField("job_responsibilities")
    private String jobResponsibilities;

    /**
     * 工作班次：day-白班/night-夜班/shift-轮班
     */
    @TableField("shift_type")
    private String shiftType;

    /**
     * 班次时间
     */
    @TableField("shift_time")
    private String shiftTime;

    /**
     * 基本工资
     */
    @TableField("base_salary")
    private BigDecimal baseSalary;

    /**
     * 岗位津贴
     */
    @TableField("position_allowance")
    private BigDecimal positionAllowance;

    /**
     * 绩效系数
     */
    @TableField("performance_coefficient")
    private BigDecimal performanceCoefficient;

    /**
     * 学历
     */
    @TableField("education")
    private String education;

    /**
     * 专业
     */
    @TableField("major")
    private String major;

    /**
     * 毕业院校
     */
    @TableField("graduated_school")
    private String graduatedSchool;

    /**
     * 毕业时间
     */
    @TableField("graduation_date")
    private LocalDateTime graduationDate;

    /**
     * 工作经验（年）
     */
    @TableField("work_experience_years")
    private Integer workExperienceYears;

    /**
     * 职业资格证书
     */
    @TableField("professional_certificate")
    private String professionalCertificate;

    /**
     * 叉车证
     */
    @TableField("forklift_certificate")
    private String forkliftCertificate;

    /**
     * 健康证
     */
    @TableField("health_certificate")
    private String healthCertificate;

    /**
     * 健康证有效期
     */
    @TableField("health_certificate_expiry")
    private LocalDateTime healthCertificateExpiry;

    /**
     * 培训记录
     */
    @TableField("training_records")
    private String trainingRecords;

    /**
     * 技能等级
     */
    @TableField("skill_level")
    private String skillLevel;

    /**
     * 绩效考核分数
     */
    @TableField("performance_score")
    private BigDecimal performanceScore;

    /**
     * 奖惩记录
     */
    @TableField("reward_punishment_records")
    private String rewardPunishmentRecords;

    /**
     * 考勤记录
     */
    @TableField("attendance_records")
    private String attendanceRecords;

    /**
     * 备注
     */
    @TableField("remark")
    private String remark;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
