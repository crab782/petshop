package com.petshop.dto.oa;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Max;
import java.time.LocalDateTime;

/**
 * 任务进度更新 DTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "任务进度更新 DTO")
public class TaskProgressDTO {

    @Schema(description = "主键 ID")
    private Integer id;

    @Schema(description = "任务 ID")
    @NotNull(message = "任务 ID 不能为空")
    private Integer taskId;

    @Schema(description = "当前进度百分比（0-100）")
    @NotNull(message = "进度不能为空")
    @Min(value = 0, message = "进度不能小于 0")
    @Max(value = 100, message = "进度不能大于 100")
    private Integer progress;

    @Schema(description = "进度说明/更新内容")
    @NotBlank(message = "进度说明不能为空")
    private String progressDescription;

    @Schema(description = "完成情况备注")
    private String remark;

    @Schema(description = "附件 URL（如有）")
    private String attachmentUrl;

    @Schema(description = "更新人 ID")
    private Integer updaterId;

    @Schema(description = "更新人姓名")
    private String updaterName;

    @Schema(description = "更新人部门")
    private String department;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;

    @Schema(description = "任务标题")
    private String taskTitle;

    @Schema(description = "任务负责人 ID")
    private Integer taskOwnerId;

    @Schema(description = "任务负责人姓名")
    private String taskOwnerName;

    @Schema(description = "任务当前状态")
    private Integer taskStatus;

    @Schema(description = "任务优先级")
    private Integer taskPriority;

    @Schema(description = "计划开始时间")
    private LocalDateTime plannedStartTime;

    @Schema(description = "计划结束时间")
    private LocalDateTime plannedEndTime;

    @Schema(description = "是否逾期")
    private Boolean isOverdue;

    @Schema(description = "剩余天数")
    private Integer remainingDays;

    @Schema(description = "进度状态（0-正常 1-滞后 2-提前）")
    @Builder.Default
    private Integer progressStatus = 0;
}
