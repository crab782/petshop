package com.petshop.dto.merchant;

import lombok.Data;

import java.io.Serializable;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 店铺员工绩效 DTO
 */
@Data
public class ShopPerformanceDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    /**
     * 绩效 ID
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
     * 考核月份
     */
    private LocalDate performanceMonth;

    /**
     * 服务质量评分（1-5）
     */
    private Double serviceQualityScore;

    /**
     * 工作效率评分（1-5）
     */
    private Double efficiencyScore;

    /**
     * 客户满意度评分（1-5）
     */
    private Double satisfactionScore;

    /**
     * 团队协作评分（1-5）
     */
    private Double teamworkScore;

    /**
     * 工作态度评分（1-5）
     */
    private Double attitudeScore;

    /**
     * 综合评分
     */
    private Double totalScore;

    /**
     * 绩效等级：S/A/B/C/D
     */
    private String performanceLevel;

    /**
     * 完成订单数
     */
    private Integer completedOrders;

    /**
     * 客户好评数
     */
    private Integer positiveReviews;

    /**
     * 客户投诉数
     */
    private Integer complaints;

    /**
     * 业绩金额
     */
    private Double performanceAmount;

    /**
     * 主管评价
     */
    private String supervisorComment;

    /**
     * 员工自评
     */
    private String selfComment;

    /**
     * 改进建议
     */
    private String improvementSuggestion;

    /**
     * 是否确认
     */
    private Boolean isConfirmed;

    /**
     * 确认时间
     */
    private LocalDateTime confirmedAt;

    /**
     * 创建时间
     */
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    private LocalDateTime updatedAt;
}
