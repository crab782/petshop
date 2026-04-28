package com.petshop.service.bi;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.BiReportDTO;
import com.petshop.dto.ReportShareConfig;
import com.petshop.entity.BiReport;
import com.petshop.entity.BiReportTemplate;
import com.baomidou.mybatisplus.extension.service.IService;

import java.io.IOException;
import java.util.List;

public interface BiReportService extends IService<BiReport> {

    IPage<BiReport> getReports(Page<BiReport> page, String reportType, String businessDomain, String keyword);

    BiReport getReportById(Long id);

    BiReport createReport(BiReportDTO reportDTO);

    BiReport updateReport(Long id, BiReportDTO reportDTO);

    void deleteReport(Long id);

    List<BiReportTemplate> getReportTemplates(String templateType);

    byte[] exportReportToExcel(Long id) throws IOException;

    byte[] exportReportToPdf(Long id) throws IOException;

    byte[] exportReportToCsv(Long id) throws IOException;

    String shareReport(Long id, ReportShareConfig shareConfig);

    void scheduleReportGeneration(Long reportId, String cronExpression);
}
