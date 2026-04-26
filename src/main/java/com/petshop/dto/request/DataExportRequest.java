package com.petshop.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * 数据导出请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "数据导出请求")
public class DataExportRequest {
    @Schema(description = "数据类型：access_log-访问日志，anomaly-异常数据，compliance-合规检查")
    @NotBlank(message = "数据类型不能为空")
    private String dataType;

    @Schema(description = "导出格式：excel-Excel，csv-CSV，pdf-PDF")
    private String exportFormat = "excel";

    @Schema(description = "开始时间")
    private String startTime;

    @Schema(description = "结束时间")
    private String endTime;

    @Schema(description = "导出字段列表")
    private List<String> fields;

    @Schema(description = "导出人 ID")
    @NotNull(message = "导出人 ID 不能为空")
    private Long exportUserId;

    @Schema(description = "导出原因")
    private String exportReason;
}
