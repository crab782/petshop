package com.petshop.service.analytics;

import com.petshop.dto.analytics.ReportConfigDTO;
import com.petshop.dto.analytics.ReportDataDTO;

import java.io.IOException;
import java.util.List;
import java.util.Map;

public interface AnalyticsReportService {

    List<ReportConfigDTO> getReportConfigs(String reportType, String businessDomain);

    ReportConfigDTO getReportConfig(Long id);

    ReportConfigDTO createReportConfig(ReportConfigDTO configDTO);

    ReportConfigDTO updateReportConfig(Long id, ReportConfigDTO configDTO);

    void deleteReportConfig(Long id);

    ReportDataDTO generateReport(Long id, Map<String, Object> params);

    ReportDataDTO generateCustomReport(ReportConfigDTO configDTO, Map<String, Object> params);

    byte[] exportReportToExcel(Long id, Map<String, Object> params) throws IOException;

    byte[] exportReportToPdf(Long id, Map<String, Object> params) throws IOException;

    byte[] exportReportToCsv(Long id, Map<String, Object> params) throws IOException;

    byte[] exportDataToExcel(List<Map<String, Object>> data, List<String> headers, String fileName) throws IOException;

    byte[] exportDataToPdf(List<Map<String, Object>> data, List<String> headers, String title) throws IOException;

    byte[] exportDataToCsv(List<Map<String, Object>> data, List<String> headers) throws IOException;

    void scheduleReport(Long reportId, String cronExpression);

    void cancelSchedule(Long reportId);
}
