package com.petshop.dto;

import lombok.Data;

import java.io.Serializable;

/**
 * HIS 检查报告生成 DTO
 *
 * @author Petshop
 * @since 2026-04-26
 */
@Data
public class HisExaminationReportGenerateDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 报告医生 ID
     */
    private Long reportDoctorId;

    /**
     * 报告医生名称
     */
    private String reportDoctorName;

    /**
     * 审核医生 ID
     */
    private Long reviewerId;

    /**
     * 审核医生名称
     */
    private String reviewerName;

    /**
     * 建议/医嘱
     */
    private String suggestions;

    /**
     * 备注
     */
    private String remarks;
}
