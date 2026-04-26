package com.petshop.entity.exception;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 异常处理规则实体类
 * 用于配置不同异常类型的处理规则
 */
@Data
@TableName("exception_rule")
public class ExceptionRule implements Serializable {
    
    private static final long serialVersionUID = 1L;
    
    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;
    
    /**
     * 规则编号
     */
    @TableField("rule_no")
    private String ruleNo;
    
    /**
     * 规则名称
     */
    @TableField("rule_name")
    private String ruleName;
    
    /**
     * 规则描述
     */
    @TableField("rule_description")
    private String ruleDescription;
    
    /**
     * 规则类型：AUTO-自动处理，MANUAL-人工处理，MIXED-混合处理
     */
    @TableField("rule_type")
    private String ruleType;
    
    /**
     * 适用的异常类型（JSON 数组，存储 ExceptionType code）
     */
    @TableField("applicable_exception_types")
    private String applicableExceptionTypes;
    
    /**
     * 适用的业务类型（order/service/product/system）
     */
    @TableField("business_type")
    private String businessType;
    
    /**
     * 触发条件（JSON 格式，定义触发规则的条件）
     */
    @TableField("trigger_conditions")
    private String triggerConditions;
    
    /**
     * 优先级（数字越小优先级越高）
     */
    @TableField("priority")
    private Integer priority;
    
    /**
     * 自动处理动作（JSON 格式，定义自动处理的动作）
     */
    @TableField("auto_actions")
    private String autoActions;
    
    /**
     * 通知策略（JSON 格式，定义通知对象和方式）
     */
    @TableField("notification_strategy")
    private String notificationStrategy;
    
    /**
     * 升级策略（JSON 格式，定义升级条件）
     */
    @TableField("escalation_strategy")
    private String escalationStrategy;
    
    /**
     * 超时时间（分钟）
     */
    @TableField("timeout_minutes")
    private Integer timeoutMinutes;
    
    /**
     * 预期解决时间（分钟）
     */
    @TableField("expected_resolve_minutes")
    private Integer expectedResolveMinutes;
    
    /**
     * 补偿规则（JSON 格式，定义补偿方案）
     */
    @TableField("compensation_rules")
    private String compensationRules;
    
    /**
     * 默认处理人 ID
     */
    @TableField("default_handler_id")
    private Long defaultHandlerId;
    
    /**
     * 默认处理人姓名
     */
    @TableField("default_handler_name")
    private String defaultHandlerName;
    
    /**
     * 备用处理人 ID（JSON 数组）
     */
    @TableField("backup_handlers")
    private String backupHandlers;
    
    /**
     * 规则版本
     */
    @TableField("rule_version")
    private String ruleVersion;
    
    /**
     * 上一版本 ID
     */
    @TableField("previous_version_id")
    private Long previousVersionId;
    
    /**
     * 规则状态：ACTIVE-启用，INACTIVE-禁用，DRAFT-草稿，DEPRECATED-废弃
     */
    @TableField("rule_status")
    private String ruleStatus;
    
    /**
     * 生效时间
     */
    @TableField("effective_time")
    private LocalDateTime effectiveTime;
    
    /**
     * 失效时间
     */
    @TableField("expire_time")
    private LocalDateTime expireTime;
    
    /**
     * 规则执行次数统计
     */
    @TableField("execution_count")
    private Integer executionCount;
    
    /**
     * 规则成功执行次数
     */
    @TableField("success_count")
    private Integer successCount;
    
    /**
     * 规则失败执行次数
     */
    @TableField("failure_count")
    private Integer failureCount;
    
    /**
     * 平均处理时长（分钟）
     */
    @TableField("avg_process_minutes")
    private Double avgProcessMinutes;
    
    /**
     * 规则评分（1-10 分）
     */
    @TableField("rule_rating")
    private Double ruleRating;
    
    /**
     * 是否系统内置规则
     */
    @TableField("is_system_rule")
    private Boolean isSystemRule;
    
    /**
     * 备注
     */
    @TableField("remark")
    private String remark;
    
    /**
     * 扩展配置（JSON 格式）
     */
    @TableField("extra_config")
    private String extraConfig;
    
    /**
     * 创建时间
     */
    @TableField(value = "create_time", fill = FieldFill.INSERT)
    private LocalDateTime createTime;
    
    /**
     * 更新时间
     */
    @TableField(value = "update_time", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updateTime;
    
    /**
     * 创建者 ID
     */
    @TableField(value = "create_by", fill = FieldFill.INSERT)
    private Long createBy;
    
    /**
     * 更新者 ID
     */
    @TableField(value = "update_by", fill = FieldFill.INSERT_UPDATE)
    private Long updateBy;
    
    /**
     * 逻辑删除标志
     */
    @TableLogic
    @TableField("deleted")
    private Integer deleted;
}
