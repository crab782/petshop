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
@Schema(description = "项目导出请求")
public class ProjectExportRequest {

    @Schema(description = "项目 ID")
    private Long projectId;

    @Schema(description = "导出格式：excel, pdf, csv")
    private String format;

    @Schema(description = "导出范围：all, selected")
    private String scope;

    @Schema(description = "开始时间")
    private java.time.LocalDateTime startTime;

    @Schema(description = "结束时间")
    private java.time.LocalDateTime endTime;

    @Schema(description = "日期范围")
    private String dateRange;

    @Schema(description = "项目 ID 列表")
    private java.util.List<Long> projectIds;
}
