package com.petshop.dto.pms;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

/**
 * 资源调度请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "资源调度请求")
public class ResourceScheduleRequest {
    @Schema(description = "商家 ID")
    @NotNull(message = "商家 ID 不能为空")
    private Long merchantId;

    @Schema(description = "调度日期")
    @NotNull(message = "调度日期不能为空")
    private LocalDate scheduleDate;

    @Schema(description = "资源 ID")
    private Long resourceId;

    @Schema(description = "资源类型：staff-员工，room-房间，equipment-设备")
    @NotBlank(message = "资源类型不能为空")
    private String resourceType;

    @Schema(description = "调度类型：allocate-分配，release-释放，adjust-调整")
    @NotBlank(message = "调度类型不能为空")
    private String scheduleType;

    @Schema(description = "开始时间")
    @NotNull(message = "开始时间不能为空")
    private LocalDateTime startTime;

    @Schema(description = "结束时间")
    @NotNull(message = "结束时间不能为空")
    private LocalDateTime endTime;

    @Schema(description = "调度说明")
    private String scheduleDescription;

    @Schema(description = "调度人 ID")
    private Long schedulerId;

    @Schema(description = "关联业务 ID")
    private Long relatedBusinessId;

    @Schema(description = "优先级")
    private Integer priority;

    @Schema(description = "分页：页码")
    private Integer pageNum = 1;

    @Schema(description = "分页：每页数量")
    private Integer pageSize = 10;
}
