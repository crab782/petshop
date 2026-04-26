package com.petshop.dto;

import lombok.Data;

import java.io.Serializable;

/**
 * HIS 检查结果录入 DTO
 *
 * @author Petshop
 * @since 2026-04-26
 */
@Data
public class HisExaminationResultDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 申请单 ID
     */
    private Long applicationId;

    /**
     * 检查项目 ID
     */
    private Long examinationItemId;

    /**
     * 检查结果数据（JSON 格式）
     * 用于结构化数据（如血常规的各项指标）
     */
    private String resultData;

    /**
     * 检查结果描述（文本描述）
     * 用于影像学检查等非结构化数据
     */
    private String resultDescription;

    /**
     * 检查结论/诊断意见
     */
    private String resultConclusion;

    /**
     * 建议/医嘱
     */
    private String suggestions;

    /**
     * 是否危急值：0-否，1-是
     */
    private Boolean isCritical;

    /**
     * 危急值说明
     */
    private String criticalValueNote;

    /**
     * 备注
     */
    private String remarks;
}
