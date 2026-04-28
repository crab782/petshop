package com.petshop.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Schema(description = "合规报告生成请求")
public class ComplianceReportRequest {

    @Schema(description = "地域代码", required = true, example = "CN")
    private String regionCode;

    @Schema(description = "合规类型", example = "data_privacy")
    private String complianceType;

    @Schema(description = "开始时间", required = true)
    private LocalDateTime startTime;

    @Schema(description = "结束时间", required = true)
    private LocalDateTime endTime;

    @Schema(description = "商家ID")
    private Long merchantId;

    @Schema(description = "报告类型", example = "summary")
    private String reportType;

    @Schema(description = "报告格式", example = "json")
    private String format;
}
