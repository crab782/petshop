package com.petshop.dto.his;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * 治疗方案创建/更新请求 DTO
 */
@Data
public class HisTreatmentPlanRequest {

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
     * 治疗方案类型（drug-药物治疗，surgery-手术治疗，physiotherapy-物理治疗，other-其他）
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
     * 执行状态（pending-待执行，in_progress-执行中，completed-已完成，cancelled-已取消）
     */
    private String executionStatus;

    /**
     * 治疗记录列表
     */
    private List<TreatmentRecordItem> treatmentRecords;

    /**
     * 治疗记录项
     */
    @Data
    public static class TreatmentRecordItem {
        /**
         * 治疗项目 ID
         */
        private Long treatmentId;

        /**
         * 治疗项目名称
         */
        private String treatmentName;

        /**
         * 治疗类型（examination-检查，treatment-治疗，surgery-手术，physiotherapy-理疗，medication-用药，other-其他）
         */
        private String treatmentType;

        /**
         * 治疗描述
         */
        private String treatmentDescription;

        /**
         * 执行医生 ID
         */
        private Long doctorId;

        /**
         * 执行医生姓名
         */
        private String doctorName;

        /**
         * 计划执行时间
         */
        private LocalDateTime plannedExecutionTime;

        /**
         * 治疗时长（分钟）
         */
        private Integer duration;

        /**
         * 是否收费
         */
        private Boolean isCharged = false;

        /**
         * 单价
         */
        private BigDecimal unitPrice;

        /**
         * 数量
         */
        private Integer quantity;
    }
}
