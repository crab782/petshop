package com.petshop.entity.his;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * HIS 病历明细实体类
 * 用于存储病历的详细项目信息（检查项目、治疗项目等）
 */
@Data
@TableName("his_medical_record_detail")
public class HisMedicalRecordDetail {

    /**
     * 病历明细 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 病历 ID
     */
    @TableField("medical_record_id")
    private Long medicalRecordId;

    /**
     * 明细类型（examination-检查项目，treatment-治疗项目，medicine-药品，material-材料）
     */
    @TableField("detail_type")
    private String detailType;

    /**
     * 项目 ID（检查项目 ID/治疗项目 ID/药品 ID 等）
     */
    @TableField("item_id")
    private Long itemId;

    /**
     * 项目名称
     */
    @TableField("item_name")
    private String itemName;

    /**
     * 项目规格
     */
    @TableField("specification")
    private String specification;

    /**
     * 项目单位
     */
    @TableField("unit")
    private String unit;

    /**
     * 项目数量
     */
    @TableField("quantity")
    private Integer quantity;

    /**
     * 项目单价
     */
    @TableField("unit_price")
    private java.math.BigDecimal unitPrice;

    /**
     * 项目总价
     */
    @TableField("total_price")
    private java.math.BigDecimal totalPrice;

    /**
     * 执行状态（pending-待执行，in_progress-执行中，completed-已完成，cancelled-已取消）
     */
    @TableField("execute_status")
    private String executeStatus;

    /**
     * 执行医生 ID
     */
    @TableField("execute_doctor_id")
    private Long executeDoctorId;

    /**
     * 执行医生姓名
     */
    @TableField("execute_doctor_name")
    private String executeDoctorName;

    /**
     * 执行时间
     */
    @TableField("execute_time")
    private LocalDateTime executeTime;

    /**
     * 项目说明/备注
     */
    @TableField("description")
    private String description;

    /**
     * 执行结果说明
     */
    @TableField("execute_result")
    private String executeResult;

    /**
     * 排序
     */
    @TableField("sort_order")
    private Integer sortOrder;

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

    /**
     * 创建人 ID
     */
    @TableField("created_by")
    private Long createdBy;

    /**
     * 更新人 ID
     */
    @TableField("updated_by")
    private Long updatedBy;
}
