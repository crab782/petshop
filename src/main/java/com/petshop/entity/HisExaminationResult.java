package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * HIS 检查检验结果实体类
 * 用于记录具体的检查检验结果数据
 *
 * @author Petshop
 * @since 2026-04-26
 */
@Data
@TableName("his_examination_result")
public class HisExaminationResult implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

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
     * 检查项目 ID
     */
    @TableField("examination_item_id")
    private Long examinationItemId;

    /**
     * 项目名称
     */
    @TableField("item_name")
    private String itemName;

    /**
     * 项目类型：BLOOD_TEST(血常规), URINE_TEST(尿常规), X_RAY(X 光), ULTRASOUND(B 超) 等
     */
    @TableField("item_type")
    private String itemType;

    /**
     * 患者 ID（宠物 ID）
     */
    @TableField("pet_id")
    private Long petId;

    /**
     * 患者名称
     */
    @TableField("pet_name")
    private String petName;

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
     * 检查结果数据（JSON 格式）
     * 示例：
     * {
     *   "indicators": [
     *     {"name": "白细胞", "code": "WBC", "value": "6.5", "unit": "10^9/L", "referenceRange": "4-10", "flag": "NORMAL"},
     *     {"name": "红细胞", "code": "RBC", "value": "5.2", "unit": "10^12/L", "referenceRange": "4.5-5.5", "flag": "NORMAL"}
     *   ]
     * }
     */
    @TableField("result_data")
    private String resultData;

    /**
     * 检查结果描述（文本描述，用于影像学检查等）
     */
    @TableField("result_description")
    private String resultDescription;

    /**
     * 检查结论/诊断意见
     */
    @TableField("result_conclusion")
    private String resultConclusion;

    /**
     * 检查结果状态：NORMAL(正常), ABNORMAL(异常), CRITICAL(危急)
     */
    @TableField("result_status")
    private String resultStatus;

    /**
     * 是否危急值：0-否，1-是
     */
    @TableField("is_critical")
    private Boolean isCritical;

    /**
     * 危急值说明
     */
    @TableField("critical_value_note")
    private String criticalValueNote;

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
     * 审核状态：PENDING(待审核), APPROVED(已审核), REJECTED(已驳回)
     */
    @TableField("review_status")
    private String reviewStatus;

    /**
     * 审核时间
     */
    @TableField("review_time")
    private LocalDateTime reviewTime;

    /**
     * 审核意见
     */
    @TableField("review_opinion")
    private String reviewOpinion;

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
     * 检查结果记录时间
     */
    @TableField("result_record_time")
    private LocalDateTime resultRecordTime;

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
