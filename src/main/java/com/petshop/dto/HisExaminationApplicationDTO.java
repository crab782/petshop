package com.petshop.dto;

import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.util.List;

/**
 * HIS 检查检验申请 DTO
 *
 * @author Petshop
 * @since 2026-04-26
 */
@Data
public class HisExaminationApplicationDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 就诊 ID
     */
    private Long visitId;

    /**
     * 患者 ID（宠物 ID）
     */
    private Long petId;

    /**
     * 临床诊断
     */
    private String clinicalDiagnosis;

    /**
     * 临床症状
     */
    private String clinicalSymptoms;

    /**
     * 申请类型：ROUTINE(常规检查), EMERGENCY(急诊检查), RECHECK(复查)
     */
    private String applicationType;

    /**
     * 检查优先级：NORMAL(普通), URGENT(紧急), STAT(危急)
     */
    private String priority;

    /**
     * 检查备注/特殊说明
     */
    private String examinationNotes;

    /**
     * 检查项目列表
     */
    private List<ApplicationItemDTO> items;

    /**
     * 检查项目 DTO
     */
    @Data
    public static class ApplicationItemDTO implements Serializable {

        private static final long serialVersionUID = 1L;

        /**
         * 检查项目 ID
         */
        private Long examinationItemId;

        /**
         * 数量
         */
        private Integer quantity;

        /**
         * 检查要求/注意事项
         */
        private String examinationRequirement;

        /**
         * 执行科室 ID
         */
        private Long executionDepartmentId;
    }
}
