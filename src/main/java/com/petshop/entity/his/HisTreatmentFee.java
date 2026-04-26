package com.petshop.entity.his;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * HIS 费用明细实体类
 */
@Data
@TableName("his_treatment_fee")
public class HisTreatmentFee {

    /**
     * 费用 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 病历 ID
     */
    @TableField("medical_record_id")
    private Long medicalRecordId;

    /**
     * 处方 ID
     */
    @TableField("prescription_id")
    private Long prescriptionId;

    /**
     * 检查项目 ID
     */
    @TableField("examination_id")
    private Long examinationId;

    /**
     * 治疗项目 ID
     */
    @TableField("treatment_id")
    private Long treatmentId;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Long merchantId;

    /**
     * 宠物 ID
     */
    @TableField("pet_id")
    private Long petId;

    /**
     * 费用类型（registration-挂号费，examination-检查费，treatment-治疗费，medicine-药品费，surgery-手术费，material-材料费，other-其他）
     */
    @TableField("fee_type")
    private String feeType;

    /**
     * 费用项目名称
     */
    @TableField("fee_item_name")
    private String feeItemName;

    /**
     * 费用项目 ID
     */
    @TableField("fee_item_id")
    private Long feeItemId;

    /**
     * 数量
     */
    @TableField("quantity")
    private Integer quantity;

    /**
     * 单价
     */
    @TableField("unit_price")
    private BigDecimal unitPrice;

    /**
     * 总金额
     */
    @TableField("total_amount")
    private BigDecimal totalAmount;

    /**
     * 折扣金额
     */
    @TableField("discount_amount")
    private BigDecimal discountAmount;

    /**
     * 实际金额
     */
    @TableField("actual_amount")
    private BigDecimal actualAmount;

    /**
     * 支付状态（unpaid-未支付，paid-已支付，refunded-已退款）
     */
    @TableField("payment_status")
    private String paymentStatus;

    /**
     * 支付时间
     */
    @TableField("payment_time")
    private LocalDateTime paymentTime;

    /**
     * 支付方式（cash-现金，wechat-微信，alipay-支付宝，card-银行卡，insurance-保险）
     */
    @TableField("payment_method")
    private String paymentMethod;

    /**
     * 开单医生 ID
     */
    @TableField("doctor_id")
    private Long doctorId;

    /**
     * 开单医生姓名
     */
    @TableField("doctor_name")
    private String doctorName;

    /**
     * 执行人 ID
     */
    @TableField("executor_id")
    private Long executorId;

    /**
     * 执行人姓名
     */
    @TableField("executor_name")
    private String executorName;

    /**
     * 执行时间
     */
    @TableField("execution_time")
    private LocalDateTime executionTime;

    /**
     * 备注
     */
    @TableField("remarks")
    private String remarks;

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
