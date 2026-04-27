package com.petshop.service.finance;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.finance.TaxReport;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * 税务申报服务接口
 * 用于管理税务报表的生成、申报和管理
 */
public interface TaxReportService extends IService<TaxReport> {

    Page<TaxReport> getReportPage(Long merchantId, String reportType, String taxType, String status, LocalDate startDate, LocalDate endDate, Integer pageNum, Integer pageSize);

    TaxReport getReportDetail(Long reportId);

    TaxReport getReportByNo(String reportNo);

    TaxReport generateVatReport(Long merchantId, String reportType, LocalDate periodStart, LocalDate periodEnd);

    TaxReport generateIncomeTaxReport(Long merchantId, String reportType, LocalDate periodStart, LocalDate periodEnd);

    TaxReport generateBusinessTaxReport(Long merchantId, String reportType, LocalDate periodStart, LocalDate periodEnd);

    TaxReport submitReport(Long reportId);

    TaxReport approveReport(Long reportId, Long approverId);

    TaxReport rejectReport(Long reportId, String reason);

    TaxReport payTax(Long reportId, BigDecimal paidAmount, String paymentNo);

    TaxReport cancelReport(Long reportId, String reason);

    List<TaxReport> getPendingReports();

    List<TaxReport> getOverdueReports(LocalDate deadline);

    Map<String, Object> getTaxStatistics(Long merchantId, LocalDate startDate, LocalDate endDate);

    Map<String, BigDecimal> getTaxByType(Long merchantId, LocalDate startDate, LocalDate endDate);

    Map<String, BigDecimal> getTaxByPeriod(Long merchantId, String reportType, LocalDate startDate, LocalDate endDate);

    List<Map<String, Object>> getTaxTrend(Long merchantId, LocalDate startDate, LocalDate endDate, String granularity);

    BigDecimal getTotalTaxAmount(Long merchantId, String taxType, LocalDate startDate, LocalDate endDate);

    BigDecimal getTotalPaidTax(Long merchantId, String taxType, LocalDate startDate, LocalDate endDate);

    BigDecimal getTotalUnpaidTax(Long merchantId, String taxType, LocalDate startDate, LocalDate endDate);

    Integer countReports(Long merchantId, String status);

    void batchApproveReports(List<Long> reportIds, Long approverId);

    void batchPayTax(List<Long> reportIds, BigDecimal totalAmount, String paymentNo);

    byte[] exportTaxReport(Long reportId, String format);

    byte[] exportTaxReports(List<Long> reportIds, String format);

    Map<String, Object> generateTaxSummary(Long merchantId, Integer year);

    String generateReportNo();

    boolean existsReportForPeriod(Long merchantId, String reportType, String taxType, LocalDate periodStart, LocalDate periodEnd);

    BigDecimal calculateVat(BigDecimal revenue, BigDecimal deductibleAmount, BigDecimal taxRate);

    BigDecimal calculateIncomeTax(BigDecimal profit, BigDecimal taxRate);
}
