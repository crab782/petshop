package com.petshop.entity.pms;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 服务培训实体
 * 用于管理平台组织的商家服务培训活动
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("pms_service_training")
@Schema(description = "服务培训实体")
public class PmsServiceTraining implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "培训 ID")
    private Integer id;

    @NotBlank(message = "培训名称不能为空")
    @Size(max = 255, message = "培训名称长度不能超过 255 个字符")
    @TableField("training_name")
    @Schema(description = "培训名称")
    private String trainingName;

    @Size(max = 100, message = "培训类型长度不能超过 100 个字符")
    @TableField("training_type")
    @Schema(description = "培训类型（如：技能培训、服务规范、产品知识等）")
    private String trainingType;

    @TableField("content")
    @Schema(description = "培训内容描述")
    private String content;

    @Size(max = 100, message = "培训师长度不能超过 100 个字符")
    @TableField("trainer")
    @Schema(description = "培训师姓名")
    private String trainer;

    @TableField("target_audience")
    @Schema(description = "目标受众描述")
    private String targetAudience;

    @TableField("start_time")
    @Schema(description = "培训开始时间")
    private LocalDateTime startTime;

    @TableField("end_time")
    @Schema(description = "培训结束时间")
    private LocalDateTime endTime;

    @TableField("status")
    @Schema(description = "培训状态：planned-计划中，ongoing-进行中，completed-已完成，cancelled-已取消")
    private String status = "planned";

    @TableField("materials")
    @Schema(description = "培训资料（JSON 格式或 URL 列表）")
    private String materials;

    @TableField("assessment_method")
    @Schema(description = "考核方式描述")
    private String assessmentMethod;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
