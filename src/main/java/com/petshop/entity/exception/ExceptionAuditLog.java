package com.petshop.entity.exception;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 异常审计日志实体类
 * 记录所有异常处理的审计信息
 */
@Data
@TableName("exception_audit_log")
public class ExceptionAuditLog implements Serializable {
    
    private static final long serialVersionUID = 1L;
    
    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;
    
    /**
     * 审计日志编号
     */
    @TableField("log_no")
    private String logNo;
    
    /**
     * 异常记录 ID
     */
    @TableField("exception_id")
    private Long exceptionId;
    
    /**
     * 异常编号
     */
    @TableField("exception_no")
    private String exceptionNo;
    
    /**
     * 审计操作类型：CREATE-创建，UPDATE-更新，DELETE-删除，ASSIGN-分配，ESCALATE-升级，
     * RESOLVE-解决，CLOSE-关闭，NOTIFY-通知，COMPENSATE-补偿，EXPORT-导出，IMPORT-导入
     */
    @TableField("audit_operation")
    private String auditOperation;
    
    /**
     * 操作人 ID
     */
    @TableField("operator_id")
    private Long operatorId;
    
    /**
     * 操作人姓名
     */
    @TableField("operator_name")
    private String operatorName;
    
    /**
     * 操作人角色：USER-用户，MERCHANT-商家，STAFF-员工，ADMIN-管理员，SYSTEM-系统
     */
    @TableField("operator_role")
    private String operatorRole;
    
    /**
     * 操作人 IP 地址
     */
    @TableField("operator_ip")
    private String operatorIp;
    
    /**
     * 操作人代理信息
     */
    @TableField("operator_agent")
    private String operatorAgent;
    
    /**
     * 操作模块：EXCEPTION-异常管理，RULE-规则管理，AUDIT-审计管理，COMPENSATION-补偿管理
     */
    @TableField("operation_module")
    private String operationModule;
    
    /**
     * 操作表名
     */
    @TableField("table_name")
    private String tableName;
    
    /**
     * 操作记录 ID
     */
    @TableField("record_id")
    private Long recordId;
    
    /**
     * 操作前的数据（JSON 格式）
     */
    @TableField("before_data")
    private String beforeData;
    
    /**
     * 操作后的数据（JSON 格式）
     */
    @TableField("after_data")
    private String afterData;
    
    /**
     * 变更字段（JSON 数组，记录变更的字段名）
     */
    @TableField("changed_fields")
    private String changedFields;
    
    /**
     * 操作说明
     */
    @TableField("operation_remark")
    private String operationRemark;
    
    /**
     * 操作结果：SUCCESS-成功，FAILURE-失败，PARTIAL-部分成功
     */
    @TableField("operation_result")
    private String operationResult;
    
    /**
     * 错误信息
     */
    @TableField("error_message")
    private String errorMessage;
    
    /**
     * 操作耗时（毫秒）
     */
    @TableField("operation_duration")
    private Long operationDuration;
    
    /**
     * 是否敏感操作
     */
    @TableField("is_sensitive")
    private Boolean isSensitive;
    
    /**
     * 敏感操作原因
     */
    @TableField("sensitive_reason")
    private String sensitiveReason;
    
    /**
     * 是否需要审批
     */
    @TableField("need_approval")
    private Boolean needApproval;
    
    /**
     * 审批状态：PENDING-待审批，APPROVED-已通过，REJECTED-已拒绝
     */
    @TableField("approval_status")
    private String approvalStatus;
    
    /**
     * 审批人 ID
     */
    @TableField("approver_id")
    private Long approverId;
    
    /**
     * 审批人姓名
     */
    @TableField("approver_name")
    private String approverName;
    
    /**
     * 审批时间
     */
    @TableField("approval_time")
    private LocalDateTime approvalTime;
    
    /**
     * 审批意见
     */
    @TableField("approval_opinion")
    private String approvalOpinion;
    
    /**
     * 风险等级：LOW-低风险，MEDIUM-中风险，HIGH-高风险，CRITICAL-严重风险
     */
    @TableField("risk_level")
    private String riskLevel;
    
    /**
     * 风险评估说明
     */
    @TableField("risk_assessment")
    private String riskAssessment;
    
    /**
     * 关联的业务 ID
     */
    @TableField("business_id")
    private String businessId;
    
    /**
     * 关联的业务类型
     */
    @TableField("business_type")
    private String businessType;
    
    /**
     * 扩展信息（JSON 格式）
     */
    @TableField("extra_info")
    private String extraInfo;
    
    /**
     * 操作时间
     */
    @TableField(value = "operation_time", fill = FieldFill.INSERT)
    private LocalDateTime operationTime;
    
    /**
     * 创建时间
     */
    @TableField(value = "create_time", fill = FieldFill.INSERT)
    private LocalDateTime createTime;
    
    /**
     * 逻辑删除标志
     */
    @TableLogic
    @TableField("deleted")
    private Integer deleted;
}
