package com.petshop.dto.api;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * API 调用统计 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "API 调用统计 DTO")
public class ApiStatsDTO {

    @Schema(description = "应用 ID")
    private Integer appId;

    @Schema(description = "总调用次数")
    private Long totalCalls;

    @Schema(description = "成功次数")
    private Long successCalls;

    @Schema(description = "失败次数")
    private Long failedCalls;

    @Schema(description = "成功率（百分比）")
    private Double successRate;

    @Schema(description = "平均响应时间（ms）")
    private Long avgResponseTime;

    @Schema(description = "开始时间")
    private String startTime;

    @Schema(description = "结束时间")
    private String endTime;

    @Schema(description = "调用趋势（JSON 数组）")
    private String callTrend;
}
