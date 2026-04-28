package com.petshop.dto.pms;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "项目统计DTO")
public class ProjectStatisticsDTO {

    @Schema(description = "总项目数")
    private Long totalProjects;

    @Schema(description = "进行中项目数")
    private Long activeProjects;

    @Schema(description = "已完成项目数")
    private Long completedProjects;

    @Schema(description = "总预约数")
    private Long totalAppointments;

    @Schema(description = "总服务数")
    private Long totalServices;

    @Schema(description = "总收入")
    private java.math.BigDecimal totalRevenue;
}
