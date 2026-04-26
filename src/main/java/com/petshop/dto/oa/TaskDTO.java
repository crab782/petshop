package com.petshop.dto.oa;

import com.petshop.enums.TaskPriority;
import com.petshop.enums.TaskStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 任务 DTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "任务 DTO")
public class TaskDTO {

    @Schema(description = "主键 ID")
    private Integer id;

    @Schema(description = "任务标题")
    private String title;

    @Schema(description = "任务描述")
    private String description;

    @Schema(description = "任务类型")
    private Integer type;

    @Schema(description = "优先级")
    private TaskPriority priority;

    @Schema(description = "任务状态")
    private TaskStatus status;

    @Schema(description = "创建人 ID")
    private Integer creatorId;

    @Schema(description = "创建人姓名")
    private String creatorName;

    @Schema(description = "负责人 ID")
    private Integer ownerId;

    @Schema(description = "负责人姓名")
    private String ownerName;

    @Schema(description = "参与人 ID 列表")
    private List<Integer> participantIds;

    @Schema(description = "参与人姓名列表")
    private List<String> participantNames;

    @Schema(description = "计划开始时间")
    private LocalDateTime plannedStartTime;

    @Schema(description = "计划结束时间")
    private LocalDateTime plannedEndTime;

    @Schema(description = "实际开始时间")
    private LocalDateTime actualStartTime;

    @Schema(description = "实际结束时间")
    private LocalDateTime actualEndTime;

    @Schema(description = "附件 URL")
    private String attachmentUrl;

    @Schema(description = "完成百分比")
    private Integer progress;

    @Schema(description = "备注")
    private String remark;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;

    @Schema(description = "任务日志列表")
    private List<TaskLogDTO> logs;
}
