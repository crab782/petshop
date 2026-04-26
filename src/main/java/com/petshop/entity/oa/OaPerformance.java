package com.petshop.entity.oa;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.petshop.enums.PerformanceType;
import com.petshop.enums.PerformanceStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 绩效管理实体
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("oa_performance")
@Schema(description = "绩效管理")
public class OaPerformance {

    /**
     * 主键 ID
     */
    @TableId(type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 绩效编号
     */
    @Schema(description = "绩效编号")
    private String performanceNo;

    /**
     * 员工 ID
     */
    @Schema(description = "员工 ID")
    private Integer employeeId;

    /**
     * 员工姓名
     */
    @Schema(description = "员工姓名")
    private String employeeName;

    /**
     * 员工部门
     */
    @Schema(description = "员工部门")
    private String department;

    /**
     * 员工职位
     */
    @Schema(description = "员工职位")
    private String position;

    /**
     * 考核周期类型
     */
    @Schema(description = "考核周期类型")
    private PerformanceType performanceType;

    /**
     * 考核周期开始日期
     */
    @Schema(description = "考核周期开始日期")
    private LocalDateTime periodStartDate;

    /**
     * 考核周期结束日期
     */
    @Schema(description = "考核周期结束日期")
    private LocalDateTime periodEndDate;

    /**
     * 考核年度
     */
    @Schema(description = "考核年度")
    private Integer year;

    /**
     * 考核月份
     */
    @Schema(description = "考核月份")
    private Integer month;

    /**
     * 考核季度
     */
    @Schema(description = "考核季度")
    private Integer quarter;

    /**
     * 自评得分
     */
    @Schema(description = "自评得分")
    private BigDecimal selfScore;

    /**
     * 自评说明
     */
    @Schema(description = "自评说明")
    private String selfComment;

    /**
     * 上级评分
     */
    @Schema(description = "上级评分")
    private BigDecimal supervisorScore;

    /**
     * 上级评价
     */
    @Schema(description = "上级评价")
    private String supervisorComment;

    /**
     * 上级 ID
     */
    @Schema(description = "上级 ID")
    private Integer supervisorId;

    /**
     * 上级姓名
     */
    @Schema(description = "上级姓名")
    private String supervisorName;

    /**
     * 同事评分
     */
    @Schema(description = "同事评分")
    private BigDecimal peerScore;

    /**
     * 同事评价
     */
    @Schema(description = "同事评价")
    private String peerComment;

    /**
     * 下属评分
     */
    @Schema(description = "下属评分")
    private BigDecimal subordinateScore;

    /**
     * 下属评价
     */
    @Schema(description = "下属评价")
    private String subordinateComment;

    /**
     * 客户评分
     */
    @Schema(description = "客户评分")
    private BigDecimal customerScore;

    /**
     * 客户评价
     */
    @Schema(description = "客户评价")
    private String customerComment;

    /**
     * 综合得分
     */
    @Schema(description = "综合得分")
    private BigDecimal totalScore;

    /**
     * 绩效等级（A-优秀，B-良好，C-合格，D-待改进，E-不合格）
     */
    @Schema(description = "绩效等级")
    private String performanceLevel;

    /**
     * 绩效系数
     */
    @Schema(description = "绩效系数")
    private BigDecimal performanceRatio;

    /**
     * 绩效奖金
     */
    @Schema(description = "绩效奖金")
    private BigDecimal performanceBonus;

    /**
     * 绩效状态
     */
    @Schema(description = "绩效状态")
    private PerformanceStatus status;

    /**
     * 确认状态（0-未确认，1-已确认）
     */
    @Schema(description = "确认状态")
    private Integer confirmStatus;

    /**
     * 确认时间
     */
    @Schema(description = "确认时间")
    private LocalDateTime confirmTime;

    /**
     * 面谈记录
     */
    @Schema(description = "面谈记录")
    private String interviewRecord;

    /**
     * 面谈时间
     */
    @Schema(description = "面谈时间")
    private LocalDateTime interviewTime;

    /**
     * 改进计划
     */
    @Schema(description = "改进计划")
    private String improvementPlan;

    /**
     * 备注
     */
    @Schema(description = "备注")
    private String remark;

    /**
     * 创建时间
     */
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
