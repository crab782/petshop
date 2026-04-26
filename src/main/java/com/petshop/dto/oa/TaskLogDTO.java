package com.petshop.dto.oa;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 任务日志 DTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "任务日志 DTO")
public class TaskLogDTO {

    @Schema(description = "主键 ID")
    private Integer id;

    @Schema(description = "任务 ID")
    private Integer taskId;

    @Schema(description = "操作人 ID")
    private Integer operatorId;

    @Schema(description = "操作人姓名")
    private String operatorName;

    @Schema(description = "操作类型")
    private String action;

    @Schema(description = "操作内容")
    private String content;

    @Schema(description = "变更前状态")
    private String previousStatus;

    @Schema(description = "变更后状态")
    private String newStatus;

    @Schema(description = "备注")
    private String remark;

    @Schema(description = "IP 地址")
    private String ipAddress;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;
}
