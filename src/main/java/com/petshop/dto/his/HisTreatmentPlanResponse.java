package com.petshop.dto.his;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * 治疗方案响应 DTO
 */
@Data
public class HisTreatmentPlanResponse {

    /**
     * 治疗方案 ID
     */
    private Long id;

    /**
     * 病历 ID
     */
    private Long medicalRecordId;

    /**
     * 诊断结果 ID
     */
    private Long diagnosisResultId;

    /**
     * 治疗方案名称
     */
    private String planName;

    /**
     * 治疗方案类型
     */
    private String planType;

    /**
     * 治疗方案描述
     */
    private String planDescription;

    /**
     * 治疗目标
     */
    private String treatmentGoal;

    /**
     * 治疗周期（天）
     */
    private Integer treatmentCycle;

    /**
     * 治疗频率
     */
    private String treatmentFrequency;

    /**
     * 用药说明
     */
    private String medicationInstructions;

    /**
     * 注意事项
     */
    private String precautions;

    /**
     * 预期效果
     */
    private String expectedEffect;

    /**
     * 治疗费用预估
     */
    private BigDecimal estimatedCost;

    /**
     * 制定医生 ID
     */
    private Long doctorId;

    /**
     * 制定医生姓名
     */
    private String doctorName;

    /**
     * 制定时间
     */
    private LocalDateTime planTime;

    /**
     * 执行状态
     */
    private String executionStatus;

    /**
     * 开始时间
     */
    private LocalDateTime startTime;

    /**
     * 结束时间
     */
    private LocalDateTime endTime;

    /**
     * 审核状态
     */
    private String reviewStatus;

    /**
     * 创建时间
     */
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    private LocalDateTime updatedAt;

    /**
     * 治疗记录列表
     */
    private List<TreatmentRecordVO> treatmentRecords;

    /**
     * 费用汇总信息
     */
    private FeeSummaryVO feeSummary;

    /**
     * 治疗记录 VO
     */
    @Data
    public static class TreatmentRecordVO {
        /**
         * 治疗记录 ID
         */
        private Long id;

        /**
         * 治疗项目名称
         */
        private String treatmentName;

        /**
         * 治疗类型
         */
        private String treatmentType;

        /**
         * 执行医生姓名
         */
        private String doctorName;

        /**
         * 计划执行时间
         */
        private LocalDateTime plannedExecutionTime;

        /**
         * 实际执行时间
         */
        private LocalDateTime actualExecutionTime;

        /**
         * 执行状态
         */
        private String executionStatus;

        /**
         * 是否收费
         */
        private Boolean isCharged;

        /**
         * 费用金额
         */
        private BigDecimal feeAmount;
    }

    /**
     * 费用汇总 VO
     */
    @Data
    public static class FeeSummaryVO {
        /**
         * 总费用
         */
        private BigDecimal totalAmount;

        /**
         * 医保报销金额
         */
        private BigDecimal insuranceAmount;

        /**
         * 自付金额
         */
        private BigDecimal selfPayAmount;

        /**
         * 已支付金额
         */
        private BigDecimal paidAmount;

        /**
         * 未支付金额
         */
        private BigDecimal unpaidAmount;
    }
}
