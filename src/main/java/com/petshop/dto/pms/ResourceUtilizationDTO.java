package com.petshop.dto.pms;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 资源利用率统计 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "资源利用率统计")
public class ResourceUtilizationDTO {
    @Schema(description = "资源 ID")
    private Long resourceId;

    @Schema(description = "资源名称")
    private String resourceName;

    @Schema(description = "资源类型：staff-员工，room-房间，equipment-设备")
    private String resourceType;

    @Schema(description = "总工时/总使用时间")
    private Integer totalHours;

    @Schema(description = "可用工时/可用时间")
    private Integer availableHours;

    @Schema(description = "已用工时/已用时间")
    private Integer usedHours;

    @Schema(description = "利用率（百分比）")
    private Double utilizationRate;

    @Schema(description = "空闲工时/空闲时间")
    private Integer idleHours;

    @Schema(description = "统计日期")
    private String statisticsDate;

    @Schema(description = "统计周期：day-天，week-周，month-月")
    private String statisticsPeriod;
}
