package com.petshop.dto.pms;

import lombok.Data;

import java.time.LocalDate;

@Data
public class AnalysisExportDTO {
    private LocalDate startDate;
    private LocalDate endDate;
    private String exportType;
    private Boolean includeServiceBreakdown;
    private Boolean includeTechnicianBreakdown;
    private Boolean includeTrendAnalysis;
}
