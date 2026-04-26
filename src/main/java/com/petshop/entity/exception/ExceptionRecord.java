package com.petshop.entity.exception;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 异常记录实体类
 * 记录系统中发生的所有异常事件
 */
@Data
@TableName("exception_record")
public class ExceptionRecord implements Serializable {
    
    private static final long serialVersionUID = 1L;
    
    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;
    
    /**
     * 异常编号（业务唯一标识）
     */
    @TableField("exception_no")
    private String exceptionNo;
    
    /**
     * 异常类型码
     */
    @TableField("exception_type")
    private Integer exceptionType;
    
    /**
     * 异常等级
     */
    @TableField("exception_level")
    private Integer exceptionLevel;
    
    /**
     * 异常状态：PENDING-待处理，PROCESSING-处理中，RESOLVED-已解决，CLOSED-已关闭，ESCALATED-已升级
     */
    @TableField("exception_status")
    private String exceptionStatus;
    
    /**
     * 异常标题
     */
    @TableField("title")
    private String title;
    
    /**
     * 异常描述
     */
    @TableField("description")
    private String description;
    
    /**
     * 异常堆栈信息
     */
    @TableField("stack_trace")
    private String stackTrace;
    
    /**
     * 异常发生位置（类名。方法名）
     */
    @TableField("location")
    private String location;
    
    /**
     * 相关业务 ID（订单 ID、服务 ID、商品 ID 等）
     */
    @TableField("business_id")
    private String businessId;
    
    /**
     * 业务类型（order/service/product/system 等）
     */
    @TableField("business_type")
    private String businessType;
    
    /**
     * 相关用户 ID
     */
    @TableField("user_id")
    private Long userId;
    
    /**
     * 相关商家 ID
     */
    @TableField("merchant_id")
    private Long merchantId;
    
    /**
     * 异常发生时的请求 URL
     */
    @TableField("request_url")
    private String requestUrl;
    
    /**
     * 异常发生时的请求方法
     */
    @TableField("request_method")
    private String requestMethod;
    
    /**
     * 异常发生时的请求参数
     */
    @TableField("request_params")
    private String requestParams;
    
    /**
     * 用户 IP 地址
     */
    @TableField("user_ip")
    private String userIp;
    
    /**
     * 用户代理（浏览器信息）
     */
    @TableField("user_agent")
    private String userAgent;
    
    /**
     * 处理人 ID
     */
    @TableField("handler_id")
    private Long handlerId;
    
    /**
     * 处理人姓名
     */
    @TableField("handler_name")
    private String handlerName;
    
    /**
     * 处理说明
     */
    @TableField("handle_remark")
    private String handleRemark;
    
    /**
     * 处理结果
     */
    @TableField("handle_result")
    private String handleResult;
    
    /**
     * 补偿措施
     */
    @TableField("compensation")
    private String compensation;
    
    /**
     * 补偿金额
     */
    @TableField("compensation_amount")
    private java.math.BigDecimal compensationAmount;
    
    /**
     * 是否已通知用户
     */
    @TableField("notified")
    private Boolean notified;
    
    /**
     * 通知时间
     */
    @TableField("notify_time")
    private LocalDateTime notifyTime;
    
    /**
     * 是否已通知管理员
     */
    @TableField("admin_notified")
    private Boolean adminNotified;
    
    /**
     * 通知管理员时间
     */
    @TableField("admin_notify_time")
    private LocalDateTime adminNotifyTime;
    
    /**
     * 异常发生时间
     */
    @TableField(value = "occur_time", fill = FieldFill.INSERT)
    private LocalDateTime occurTime;
    
    /**
     * 处理开始时间
     */
    @TableField("handle_start_time")
    private LocalDateTime handleStartTime;
    
    /**
     * 处理结束时间
     */
    @TableField("handle_end_time")
    private LocalDateTime handleEndTime;
    
    /**
     * 预计解决时间
     */
    @TableField("expected_resolve_time")
    private LocalDateTime expectedResolveTime;
    
    /**
     * 实际解决时间
     */
    @TableField("actual_resolve_time")
    private LocalDateTime actualResolveTime;
    
    /**
     * 响应时长（分钟）
     */
    @TableField("response_time_minutes")
    private Integer responseTimeMinutes;
    
    /**
     * 解决时长（分钟）
     */
    @TableField("resolve_time_minutes")
    private Integer resolveTimeMinutes;
    
    /**
     * 是否超时
     */
    @TableField("is_overdue")
    private Boolean isOverdue;
    
    /**
     * 超时原因
     */
    @TableField("overdue_reason")
    private String overdueReason;
    
    /**
     * 升级次数
     */
    @TableField("escalation_count")
    private Integer escalationCount;
    
    /**
     * 最后升级时间
     */
    @TableField("last_escalation_time")
    private LocalDateTime lastEscalationTime;
    
    /**
     * 关联的异常 ID（用于异常链）
     */
    @TableField("parent_exception_id")
    private Long parentExceptionId;
    
    /**
     * 异常来源：SYSTEM-系统自动检测，USER-用户上报，MERCHANT-商家上报，STAFF-员工上报
     */
    @TableField("source")
    private String source;
    
    /**
     * 影响范围：SINGLE-单个用户，MULTIPLE-多个用户，ALL-全部用户，SYSTEM-系统级
     */
    @TableField("impact_scope")
    private String impactScope;
    
    /**
     * 影响用户数量
     */
    @TableField("affected_user_count")
    private Integer affectedUserCount;
    
    /**
     * 经济损失金额
     */
    @TableField("economic_loss")
    private java.math.BigDecimal economicLoss;
    
    /**
     * 是否触发告警
     */
    @TableField("alert_triggered")
    private Boolean alertTriggered;
    
    /**
     * 告警级别
     */
    @TableField("alert_level")
    private Integer alertLevel;
    
    /**
     * 告警时间
     */
    @TableField("alert_time")
    private LocalDateTime alertTime;
    
    /**
     * 告警接收人
     */
    @TableField("alert_receivers")
    private String alertReceivers;
    
    /**
     * 规则 ID（触发该异常处理的规则）
     */
    @TableField("rule_id")
    private Long ruleId;
    
    /**
     * 规则版本
     */
    @TableField("rule_version")
    private String ruleVersion;
    
    /**
     * 扩展字段（JSON 格式）
     */
    @TableField("extra_data")
    private String extraData;
    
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
