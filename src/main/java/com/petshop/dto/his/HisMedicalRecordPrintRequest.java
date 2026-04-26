package com.petshop.dto.his;

import lombok.Data;

/**
 * HIS 病历打印请求 DTO
 */
@Data
public class HisMedicalRecordPrintRequest {

    /**
     * 打印格式（pdf- PDF 格式，html- HTML 格式，image- 图片格式）
     */
    private String printFormat = "pdf";

    /**
     * 是否包含处方信息
     */
    private Boolean includePrescription = true;

    /**
     * 是否包含检查结果
     */
    private Boolean includeExamination = true;

    /**
     * 是否包含诊断结果
     */
    private Boolean includeDiagnosis = true;

    /**
     * 是否包含附件
     */
    private Boolean includeAttachments = false;

    /**
     * 纸张大小（A4, A5, B5）
     */
    private String paperSize = "A4";

    /**
     * 打印方向（portrait- 纵向，landscape- 横向）
     */
    private String orientation = "portrait";

    /**
     * 是否双面打印
     */
    private Boolean duplex = false;

    /**
     * 打印份数
     */
    private Integer copies = 1;
}
