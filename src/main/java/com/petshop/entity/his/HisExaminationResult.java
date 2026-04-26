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
     * 检查项目 ID
     */
    @TableField("examination_item_id")
    private Long examinationItemId;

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
     * 检查结论
     */
    @TableField("conclusion")
    private String conclusion;

    /**
     * 建议
     */
    @TableField("suggestions")
    private String suggestions;

    /**
     * 危急值标志
     */
    @TableField("is_critical")
    private Boolean isCritical = false;

    /**
     * 危急值描述
     */
    @TableField("critical_description")
    private String criticalDescription;

    /**
     * 报告图片/附件路径（逗号分隔）
     */
    @TableField("report_images")
    private String reportImages;

    /**
     * 审核状态（pending-待审核，approved-已通过，rejected-已拒绝）
     */
    @TableField("review_status")
    private String reviewStatus;

    /**
     * 审核人 ID
     */
    @TableField("reviewer_id")
    private Long reviewerId;

    /**
     * 审核时间
     */
    @TableField("review_time")
    private LocalDateTime reviewTime;

    /**
     * 审核意见
     */
    @TableField("review_comment")
    private String reviewComment;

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
