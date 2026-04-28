package com.petshop.entity.exception;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.Getter;
import lombok.AllArgsConstructor;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 异常状态枚举
 */
@Getter
@AllArgsConstructor
class ExceptionStatusEnum {
    public static final String PENDING = "PENDING";
    public static final String PROCESSING = "PROCESSING";
    public static final String RESOLVED = "RESOLVED";
    public static final String CLOSED = "CLOSED";
    public static final String ESCALATED = "ESCALATED";
    
    private final String code;
    private final String name;
    
    public static String[] values() {
        return new String[]{PENDING, PROCESSING, RESOLVED, CLOSED, ESCALATED};
    }
}

/**
 * 异常处理记录实体类
 * 记录异常处理的详细过程
 */
@Data
@TableName("exception_process_record")
public class ExceptionProcessRecord implements Serializable {
    
    private static final long serialVersionUID = 1L;
    
    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;
    
    /**
     * 异常记录 ID
     */
    @TableField("exception_id")
    private Long exceptionId;
    
    /**
     * 处理步骤
     */
    @TableField("step")
    private Integer step;
    
    /**
     * 操作类型：CREATE-创建，ASSIGN-分配，PROCESS-处理，ESCALATE-升级，RESOLVE-解决，CLOSE-关闭，COMMENT-评论
     */
    @TableField("operation_type")
    private String operationType;
    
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
     * 操作说明
     */
    @TableField("operation_remark")
    private String operationRemark;
    
    /**
     * 处理前的状态
     */
    @TableField("before_status")
    private String beforeStatus;
    
    /**
     * 处理后的状态
     */
    @TableField("after_status")
    private String afterStatus;
    
    /**
     * 处理前的等级
     */
    @TableField("before_level")
    private Integer beforeLevel;
    
    /**
     * 处理后的等级
     */
    @TableField("after_level")
    private Integer afterLevel;
    
    /**
     * 指派给的处理人 ID
     */
    @TableField("assigned_to")
    private Long assignedTo;
    
    /**
     * 指派给的处理人姓名
     */
    @TableField("assigned_to_name")
    private String assignedToName;
    
    /**
     * 升级原因
     */
    @TableField("escalation_reason")
    private String escalationReason;
    
    /**
     * 升级到的级别
     */
    @TableField("escalated_level")
    private Integer escalatedLevel;
    
    /**
     * 解决方案
     */
    @TableField("solution")
    private String solution;
    
    /**
     * 补偿措施
     */
    @TableField("compensation_measure")
    private String compensationMeasure;
    
    /**
     * 补偿金额
     */
    @TableField("compensation_amount")
    private java.math.BigDecimal compensationAmount;
    
    /**
     * 补偿类型：NONE-无补偿，COUPON-优惠券，REFUND-退款，POINTS-积分，CASH-现金，OTHER-其他
     */
    @TableField("compensation_type")
    private String compensationType;
    
    /**
     * 用户满意度评分（1-5 星）
     */
    @TableField("satisfaction_rating")
    private Integer satisfactionRating;
    
    /**
     * 用户反馈
     */
    @TableField("user_feedback")
    private String userFeedback;
    
    /**
     * 附件（JSON 数组，存储附件 URL）
     */
    @TableField("attachments")
    private String attachments;
    
    /**
     * 内部备注（仅管理员可见）
     */
    @TableField("internal_note")
    private String internalNote;
    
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
     * 更新时间
     */
    @TableField(value = "update_time", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updateTime;
    
    /**
     * 逻辑删除标志
     */
    @TableLogic
    @TableField("deleted")
    private Integer deleted;
}
