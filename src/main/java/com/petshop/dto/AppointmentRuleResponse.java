package com.petshop.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 预约规则响应 DTO
 */
@Data
public class AppointmentRuleResponse {
    
    /**
     * 规则 ID
     */
    private Integer id;
    
    /**
     * 规则名称
     */
    private String ruleName;
    
    /**
     * 规则类型
     */
    private String ruleType;
    
    /**
     * 最小提前时间（分钟）
     */
    private Integer minAdvanceTime;
    
    /**
     * 最大提前时间（天）
     */
    private Integer maxAdvanceTime;
    
    /**
     * 取消截止时间（分钟）
     */
    private Integer cancelDeadline;
    
    /**
     * 取消违约金比例
     */
    private BigDecimal cancelPenaltyRate;
    
    /**
     * 自动确认超时时间（分钟）
     */
    private Integer autoConfirmTimeout;
    
    /**
     * 自动完成超时时间（分钟）
     */
    private Integer autoCompleteTimeout;
    
    /**
     * 时间段时长（分钟）
     */
    private Integer timeSlotDuration;
    
    /**
     * 单时段最大预约数
     */
    private Integer maxAppointmentsPerSlot;
    
    /**
     * 状态
     */
    private String status;
    
    /**
     * 创建时间
     */
    private LocalDateTime createdAt;
    
    /**
     * 更新时间
     */
    private LocalDateTime updatedAt;
}
