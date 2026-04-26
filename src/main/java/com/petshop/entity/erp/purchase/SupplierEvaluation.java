package com.petshop.entity.erp.purchase;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 供应商评价实体
 * 用于记录供应商的综合评价信息
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("erp_supplier_evaluation")
public class SupplierEvaluation implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 评价 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Integer merchantId;

    /**
     * 供应商 ID
     */
    @TableField("supplier_id")
    private Integer supplierId;

    /**
     * 供应商名称
     */
    @TableField("supplier_name")
    private String supplierName;

    /**
     * 评价类型：regular-定期评价/temporary-临时评价/special-专项评价
     */
    @TableField("evaluation_type")
    private String evaluationType;

    /**
     * 评价周期开始日期
     */
    @TableField("period_start_date")
    private LocalDateTime periodStartDate;

    /**
     * 评价周期结束日期
     */
    @TableField("period_end_date")
    private LocalDateTime periodEndDate;

    /**
     * 评价日期
     */
    @TableField("evaluation_date")
    private LocalDateTime evaluationDate;

    /**
     * 评价状态：pending-待评价/in_progress-评价中/completed-已完成
     */
    @TableField("status")
    private String status;

    /**
     * 质量评分（1-5 分）
     */
    @TableField("quality_score")
    private BigDecimal qualityScore;

    /**
     * 质量评价说明
     */
    @TableField("quality_comment")
    private String qualityComment;

    /**
     * 交货评分（1-5 分）
     */
    @TableField("delivery_score")
    private BigDecimal deliveryScore;

    /**
     * 交货评价说明
     */
    @TableField("delivery_comment")
    private String deliveryComment;

    /**
     * 价格评分（1-5 分）
     */
    @TableField("price_score")
    private BigDecimal priceScore;

    /**
     * 价格评价说明
     */
    @TableField("price_comment")
    private String priceComment;

    /**
     * 服务评分（1-5 分）
     */
    @TableField("service_score")
    private BigDecimal serviceScore;

    /**
     * 服务评价说明
     */
    @TableField("service_comment")
    private String serviceComment;

    /**
     * 信誉评分（1-5 分）
     */
    @TableField("credit_score")
    private BigDecimal creditScore;

    /**
     * 信誉评价说明
     */
    @TableField("credit_comment")
    private String creditComment;

    /**
     * 配合度评分（1-5 分）
     */
    @TableField("cooperation_score")
    private BigDecimal cooperationScore;

    /**
     * 配合度评价说明
     */
    @TableField("cooperation_comment")
    private String cooperationComment;

    /**
     * 创新能力评分（1-5 分）
     */
    @TableField("innovation_score")
    private BigDecimal innovationScore;

    /**
     * 创新能力评价说明
     */
    @TableField("innovation_comment")
    private String innovationComment;

    /**
     * 综合评分
     */
    @TableField("total_score")
    private BigDecimal totalScore;

    /**
     * 综合评级：A-优秀/B-良好/C-一般/D-较差/E-不合格
     */
    @TableField("total_level")
    private String totalLevel;

    /**
     * 交货准时率
     */
    @TableField("delivery_rate")
    private BigDecimal deliveryRate;

    /**
     * 质量合格率
     */
    @TableField("quality_rate")
    private BigDecimal qualityRate;

    /**
     * 订单完成率
     */
    @TableField("order_completion_rate")
    private BigDecimal orderCompletionRate;

    /**
     * 投诉次数
     */
    @TableField("complaint_count")
    private Integer complaintCount;

    /**
     * 退货次数
     */
    @TableField("return_count")
    private Integer returnCount;

    /**
     * 合作订单数
     */
    @TableField("cooperation_order_count")
    private Integer cooperationOrderCount;

    /**
     * 合作金额
     */
    @TableField("cooperation_amount")
    private BigDecimal cooperationAmount;

    /**
     * 主要优点
     */
    @TableField("main_advantages")
    private String mainAdvantages;

    /**
     * 主要缺点
     */
    @TableField("main_disadvantages")
    private String mainDisadvantages;

    /**
     * 改进建议
     */
    @TableField("improvement_suggestion")
    private String improvementSuggestion;

    /**
     * 是否继续合作
     */
    @TableField("is_continue_cooperation")
    private Boolean isContinueCooperation;

    /**
     * 是否优先供应商
     */
    @TableField("is_priority_supplier")
    private Boolean isPrioritySupplier;

    /**
     * 是否战略合作伙伴
     */
    @TableField("is_strategic_partner")
    private Boolean isStrategicPartner;

    /**
     * 评价人 ID
     */
    @TableField("evaluator_id")
    private Integer evaluatorId;

    /**
     * 评价人姓名
     */
    @TableField("evaluator_name")
    private String evaluatorName;

    /**
     * 评价部门
     */
    @TableField("evaluator_department")
    private String evaluatorDepartment;

    /**
     * 审核人 ID
     */
    @TableField("approver_id")
    private Integer approverId;

    /**
     * 审核人姓名
     */
    @TableField("approver_name")
    private String approverName;

    /**
     * 审核时间
     */
    @TableField("approve_time")
    private LocalDateTime approveTime;

    /**
     * 审核意见
     */
    @TableField("approve_opinion")
    private String approveOpinion;

    /**
     * 备注
     */
    @TableField("remark")
    private String remark;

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
}
