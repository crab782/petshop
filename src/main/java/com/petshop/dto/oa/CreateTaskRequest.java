package com.petshop.dto.oa;

import com.petshop.enums.TaskPriority;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 创建任务请求
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "创建任务请求")
public class CreateTaskRequest {

    @NotBlank(message = "任务标题不能为空")
    @Schema(description = "任务标题", required = true)
    private String title;

    @Schema(description = "任务描述")
    private String description;

    @NotNull(message = "任务类型不能为空")
    @Schema(description = "任务类型（0-日常工作，1-临时任务，2-项目任务）", required = true)
    private Integer type;

    @NotNull(message = "优先级不能为空")
    @Schema(description = "优先级", required = true)
    private TaskPriority priority;

    @NotNull(message = "负责人 ID 不能为空")
    @Schema(description = "负责人 ID", required = true)
    private Integer ownerId;

    @Schema(description = "参与人 ID 列表")
    private List<Integer> participantIds;

    @Schema(description = "计划开始时间")
    private LocalDateTime plannedStartTime;

    @Schema(description = "计划结束时间")
    private LocalDateTime plannedEndTime;

    @Schema(description = "备注")
    private String remark;
}
