package com.petshop.entity.pms;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 项目任务实体
 * 用于管理运营项目的具体任务分解和执行
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("pms_project_task")
@Schema(description = "项目任务实体")
public class PmsProjectTask implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "任务 ID")
    private Integer id;

    @NotNull(message = "项目 ID 不能为空")
    @TableField("project_id")
    @Schema(description = "所属项目 ID")
    private Integer projectId;

    @NotBlank(message = "任务名称不能为空")
    @Size(max = 255, message = "任务名称长度不能超过 255 个字符")
    @TableField("task_name")
    @Schema(description = "任务名称")
    private String taskName;

    @TableField("description")
    @Schema(description = "任务描述")
    private String description;

    @TableField("assignee_id")
    @Schema(description = "执行人 ID")
    private Integer assigneeId;

    @TableField("due_date")
    @Schema(description = "截止日期")
    private LocalDate dueDate;

    @TableField("status")
    @Schema(description = "任务状态：pending-待处理，in_progress-进行中，completed-已完成，blocked-受阻")
    private String status = "pending";

    @Size(max = 50, message = "优先级长度不能超过 50 个字符")
    @TableField("priority")
    @Schema(description = "优先级：low-低，medium-中，high-高，urgent-紧急")
    private String priority = "medium";

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
