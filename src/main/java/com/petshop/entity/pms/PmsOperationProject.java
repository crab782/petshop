package com.petshop.entity.pms;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Size;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 运营项目实体
 * 用于管理平台运营活动、推广项目和合作项目
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("pms_operation_project")
@Schema(description = "运营项目实体")
public class PmsOperationProject implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "项目 ID")
    private Integer id;

    @NotBlank(message = "项目名称不能为空")
    @Size(max = 255, message = "项目名称长度不能超过 255 个字符")
    @TableField("project_name")
    @Schema(description = "项目名称")
    private String projectName;

    @NotNull(message = "项目类型不能为空")
    @Size(max = 50, message = "项目类型长度不能超过 50 个字符")
    @TableField("project_type")
    @Schema(description = "项目类型：promotion-推广，activity-活动，cooperation-合作")
    private String projectType;

    @TableField("description")
    @Schema(description = "项目描述")
    private String description;

    @NotNull(message = "开始日期不能为空")
    @TableField("start_date")
    @Schema(description = "开始日期")
    private LocalDate startDate;

    @NotNull(message = "结束日期不能为空")
    @TableField("end_date")
    @Schema(description = "结束日期")
    private LocalDate endDate;

    @DecimalMin(value = "0.00", message = "预算不能小于 0")
    @TableField("budget")
    @Schema(description = "项目预算")
    private BigDecimal budget;

    @TableField("target_audience")
    @Schema(description = "目标受众描述")
    private String targetAudience;

    @TableField("expected_result")
    @Schema(description = "预期效果描述")
    private String expectedResult;

    @TableField("actual_result")
    @Schema(description = "实际效果描述")
    private String actualResult;

    @TableField("status")
    @Schema(description = "项目状态：planning-策划中，ongoing-进行中，completed-已完成，cancelled-已取消")
    private String status = "planning";

    @TableField("manager_id")
    @Schema(description = "项目负责人 ID")
    private Integer managerId;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
