package com.petshop.dto.his;

import com.petshop.entity.his.*;
import lombok.Data;

import java.util.List;

/**
 * HIS 病历打印数据 DTO
 */
@Data
public class HisMedicalRecordPrintData {

    /**
     * 病历基本信息
     */
    private HisMedicalRecord medicalRecord;

    /**
     * 处方信息列表
     */
    private List<HisPrescription> prescriptions;

    /**
     * 处方明细列表
     */
    private List<HisPrescriptionItem> prescriptionItems;

    /**
     * 诊断结果列表
     */
    private List<HisDiagnosisResult> diagnosisResults;

    /**
     * 检查申请列表
     */
    private List<HisExaminationApplication> examinationApplications;

    /**
     * 检查结果列表
     */
    private List<HisExaminationResult> examinationResults;

    /**
     * 病历明细列表
     */
    private List<HisMedicalRecordDetail> medicalRecordDetails;

    /**
     * 附件列表
     */
    private List<HisMedicalRecordAttachment> attachments;

    /**
     * 打印格式
     */
    private String printFormat;

    /**
     * 纸张大小
     */
    private String paperSize;

    /**
     * 打印方向
     */
    private String orientation;

    /**
     * 打印时间
     */
    private String printTime;

    /**
     * 打印份数
     */
    private Integer copies;
}
