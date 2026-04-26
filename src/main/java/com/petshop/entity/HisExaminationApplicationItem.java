package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * HIS 检查检验申请单项目明细实体类
 * 用于记录申请单中的具体检查项目
 *
 * @author Petshop
 * @since 2026-04-26
 */
@Data
@TableName("his_examination_application_item")
public class HisExaminationApplicationItem implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 申请单 ID
     */
    @TableField("application_id")
    private Long applicationId;

    /**
     * 检查项目 ID
     */
    @TableField("examination_item_id")
    private Long examinationItemId;

    /**
     * 项目编码
     */
    @TableField("item_code")
    private String itemCode;

    /**
     * 项目名称
     */
    @TableField("item_name")
    private String itemName;

    /**
     * 项目类型
     */
    @TableField("item_type")
    private String itemType;

    /**
     * 单价
     */
    private BigDecimal price;

    /**
     * 数量
     */
    private Integer quantity;

    /**
     * 小计金额
     */
    @TableField("subtotal")
    private BigDecimal subtotal;

    /**
     * 标本类型
     */
    @TableField("specimen_type")
    private String specimenType;

    /**
     * 检查要求/注意事项
     */
    @TableField("examination_requirement")
    private String examinationRequirement;

    /**
     * 执行状态：PENDING(待执行), IN_PROGRESS(执行中), COMPLETED(已完成), CANCELLED(已取消)
     */
    @TableField("execution_status")
    private String executionStatus;

    /**
     * 执行科室 ID
     */
    @TableField("execution_department_id")
    private Long executionDepartmentId;

    /**
     * 执行科室名称
     */
    @TableField("execution_department_name")
    private String executionDepartmentName;

    /**
     * 执行人员 ID
     */
    @TableField("operator_id")
    private Long operatorId;

    /**
     * 执行人员名称
     */
    @TableField("operator_name")
    private String operatorName;

    /**
     * 执行时间
     */
    @TableField("execution_time")
    private LocalDateTime executionTime;

    /**
     * 备注
     */
    private String remarks;

    /**
     * 创建时间
     */
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
