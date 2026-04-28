package com.petshop.dto.analytics;

import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Data
public class ReportDataDTO {

    private Long reportId;
    private String reportName;
    private LocalDateTime generatedAt;
    private List<String> headers;
    private List<Map<String, Object>> rows;
    private Integer totalRows;
    private Object summary;
    private Object chartData;
}
