package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * HIS 检查检验报告实体类
 * 用于生成标准化的检查检验报告
 *
 * @author Petshop
 * @since 2026-04-26
 */
@Data
@TableName("his_examination_report")
public class HisExaminationReport implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 报告编号
     */
    @TableField("report_no")
    private String reportNo;

    /**
     * 申请单 ID
     */
    @TableField("application_id")
    private Long applicationId;

    /**
     * 申请单号
     */
    @TableField("application_no")
    private String applicationNo;

    /**
     * 商家 ID（医院/诊所 ID）
     */
    @TableField("merchant_id")
    private Long merchantId;

    /**
     * 商家名称
     */
    @TableField("merchant_name")
    private String merchantName;

    /**
     * 就诊 ID
     */
    @TableField("visit_id")
    private Long visitId;

    /**
     * 患者 ID（宠物 ID）
     */
    @TableField("pet_id")
    private Long petId;

    /**
     * 患者名称（宠物名称）
     */
    @TableField("pet_name")
    private String petName;

    /**
     * 患者类型（物种）
     */
    @TableField("pet_type")
    private String petType;

    /**
     * 患者品种
     */
    @TableField("pet_breed")
    private String petBreed;

    /**
     * 患者年龄
     */
    @TableField("pet_age")
    private Integer petAge;

    /**
     * 患者性别：MALE(雄), FEMALE(雌)
     */
    @TableField("pet_gender")
    private String petGender;

    /**
     * 患者体重（kg）
     */
    @TableField("pet_weight")
    private Double petWeight;

    /**
     * 主人姓名
     */
    @TableField("owner_name")
    private String ownerName;

    /**
     * 主人联系电话
     */
    @TableField("owner_phone")
    private String ownerPhone;

    /**
     * 检查项目 ID
     */
    @TableField("examination_item_id")
    private Long examinationItemId;

    /**
     * 检查项目名称
     */
    @TableField("item_name")
    private String itemName;

    /**
     * 检查项目类型
     */
    @TableField("item_type")
    private String itemType;

    /**
     * 临床诊断
     */
    @TableField("clinical_diagnosis")
    private String clinicalDiagnosis;

    /**
     * 临床症状
     */
    @TableField("clinical_symptoms")
    private String clinicalSymptoms;

    /**
     * 标本类型
     */
    @TableField("specimen_type")
    private String specimenType;

    /**
     * 标本采集时间
     */
    @TableField("specimen_collection_time")
    private LocalDateTime specimenCollectionTime;

    /**
     * 标本接收时间
     */
    @TableField("specimen_receive_time")
    private LocalDateTime specimenReceiveTime;

    /**
     * 检查医生/技师 ID
     */
    @TableField("examiner_id")
    private Long examinerId;

    /**
     * 检查医生/技师名称
     */
    @TableField("examiner_name")
    private String examinerName;

    /**
     * 检查时间
     */
    @TableField("examination_time")
    private LocalDateTime examinationTime;

    /**
     * 检查地点
     */
    @TableField("examination_location")
    private String examinationLocation;

    /**
     * 检查结果数据（JSON 格式）
     */
    @TableField("result_data")
    private String resultData;

    /**
     * 检查结果描述
     */
    @TableField("result_description")
    private String resultDescription;

    /**
     * 检查结论/诊断意见
     */
    @TableField("result_conclusion")
    private String resultConclusion;

    /**
     * 建议/医嘱
     */
    private String suggestions;

    /**
     * 检查结果状态：NORMAL(正常), ABNORMAL(异常), CRITICAL(危急)
     */
    @TableField("result_status")
    private String resultStatus;

    /**
     * 报告医生 ID
     */
    @TableField("report_doctor_id")
    private Long reportDoctorId;

    /**
     * 报告医生名称
     */
    @TableField("report_doctor_name")
    private String reportDoctorName;

    /**
     * 报告时间
     */
    @TableField("report_time")
    private LocalDateTime reportTime;

    /**
     * 审核医生 ID
     */
    @TableField("reviewer_id")
    private Long reviewerId;

    /**
     * 审核医生名称
     */
    @TableField("reviewer_name")
    private String reviewerName;

    /**
     * 审核时间
     */
    @TableField("review_time")
    private LocalDateTime reviewTime;

    /**
     * 报告状态：DRAFT(草稿), PRELIMINARY(初步报告), FINAL(正式报告), CANCELLED(已取消)
     */
    @TableField("report_status")
    private String reportStatus;

    /**
     * 是否已打印：0-否，1-是
     */
    @TableField("is_printed")
    private Boolean isPrinted;

    /**
     * 打印时间
     */
    @TableField("print_time")
    private LocalDateTime printTime;

    /**
     * 是否已发送：0-否，1-是
     */
    @TableField("is_sent")
    private Boolean isSent;

    /**
     * 发送时间
     */
    @TableField("send_time")
    private LocalDateTime sendTime;

    /**
     * PDF 报告路径
     */
    @TableField("pdf_path")
    private String pdfPath;

    /**
     * 备注
     */
    private String remarks;

    /**
     * 创建时间
     */
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
