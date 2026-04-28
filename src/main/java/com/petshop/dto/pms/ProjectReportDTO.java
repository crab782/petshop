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
@Schema(description = "项目报告DTO")
public class ProjectReportDTO {

    @Schema(description = "报告ID")
    private Long id;

    @Schema(description = "项目ID")
    private Long projectId;

    @Schema(description = "报告名称")
    private String reportName;

    @Schema(description = "报告类型")
    private String reportType;

    @Schema(description = "报告内容")
    private String content;

    @Schema(description = "创建时间")
    private java.time.LocalDateTime createdAt;
}
