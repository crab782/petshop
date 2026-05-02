package com.petshop.entity.his;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * HIS 检查结果实体类
 */
@Data
@TableName("his_examination_result")
public class HisExaminationResult {

    /**
     * 检查结果 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 检查申请 ID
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
     * 项目类型
     */
    @TableField("item_type")
    private String itemType;

    /**
     * 宠物 ID
     */
    @TableField("pet_id")
    private Long petId;

    /**
     * 宠物名称
     */
    @TableField("pet_name")
    private String petName;

    /**
     * 检查医生 ID
     */
    @TableField("examiner_id")
    private Long examinerId;

    /**
     * 检查医生姓名
     */
    @TableField("examiner_name")
    private String examinerName;

    /**
     * 检查时间
     */
    @TableField("examination_time")
    private LocalDateTime examinationTime;

    /**
     * 检查结果描述
     */
    @TableField("result_description")
    private String resultDescription;

    /**
     * 检查结果数据（JSON 格式，包含各项指标）
     */
    @TableField("result_data")
    private String resultData;

    /**
     * 检查结果结论
     */
    @TableField("result_conclusion")
    private String resultConclusion;

    /**
     * 检查结果状态
     */
    @TableField("result_status")
    private String resultStatus;

    /**
     * 危急值备注
     */
    @TableField("critical_value_note")
    private String criticalValueNote;

    /**
     * 是否危急值
     */
    @TableField("is_critical")
    private Boolean isCritical;

    /**
     * 审核医生 ID
     */
    @TableField("reviewer_id")
    private Long reviewerId;

    /**
     * 审核医生姓名
     */
    @TableField("reviewer_name")
    private String reviewerName;

    /**
     * 审核状态（pending-待审核，approved-已通过，rejected-已拒绝）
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
     * 结果记录时间
     */
    @TableField("result_record_time")
    private LocalDateTime resultRecordTime;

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
     * 报告生成时间
     */
    @TableField("report_time")
    private LocalDateTime reportTime;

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

    /**
     * 创建人 ID
     */
    @TableField("created_by")
    private Long createdBy;

    /**
     * 更新人 ID
     */
    @TableField("updated_by")
    private Long updatedBy;
}
