package com.petshop.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

/**
 * 任务请求 DTO
 */
@Data
@Schema(description = "任务请求 DTO")
public class OaTaskRequest {

    @Schema(description = "任务标题")
    private String title;

    @Schema(description = "任务描述")
    private String description;

    @Schema(description = "任务类型")
    private Integer type;

    @Schema(description = "优先级")
    private String priority;

    @Schema(description = "负责人 ID")
    private Long assigneeId;

    @Schema(description = "参与人 ID 列表")
    private String participantIds;

    @Schema(description = "计划开始时间")
    private java.time.LocalDateTime plannedStartTime;

    @Schema(description = "计划结束时间")
    private java.time.LocalDateTime plannedEndTime;

    @Schema(description = "附件 URL")
    private String attachmentUrl;

    @Schema(description = "备注")
    private String remark;
}
