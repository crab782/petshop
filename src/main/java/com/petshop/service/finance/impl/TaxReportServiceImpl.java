package com.petshop.service.finance.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.finance.TaxReport;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.finance.TaxReportMapper;
import com.petshop.service.finance.TaxReportService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

/**
 * 税务申报服务实现类
 */
@Slf4j
@Service
public class TaxReportServiceImpl extends ServiceImpl<TaxReportMapper, TaxReport> implements TaxReportService {

    @Resource
    private TaxReportMapper taxReportMapper;

    @Override
    public Page<TaxReport> getReportPage(Long merchantId, String reportType, String taxType, String status, LocalDate startDate, LocalDate endDate, Integer pageNum, Integer pageSize) {
        Page<TaxReport> page = new Page<>(pageNum, pageSize);
        LambdaQueryWrapper<TaxReport> wrapper = new LambdaQueryWrapper<>();
        
        if (merchantId != null) {
            wrapper.eq(TaxReport::getMerchantId, merchantId);
        }
        if (reportType != null && !reportType.isEmpty()) {
            wrapper.eq(TaxReport::getReportType, reportType);
        }
        if (taxType != null && !taxType.isEmpty()) {
            wrapper.eq(TaxReport::getTaxType, taxType);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(TaxReport::getStatus, status);
        }
        if (startDate != null) {
            wrapper.ge(TaxReport::getReportPeriodStart, startDate);
        }
        if (endDate != null) {
            wrapper.le(TaxReport::getReportPeriodEnd, endDate);
        }
        wrapper.orderByDesc(TaxReport::getCreatedAt);
        
        return this.page(page, wrapper);
    }

    @Override
    public TaxReport getReportDetail(Long reportId) {
        TaxReport report = this.getById(reportId);
        if (report == null) {
            throw new BusinessException("税务报表不存在");
        }
        return report;
    }

    @Override
    public TaxReport getReportByNo(String reportNo) {
        return taxReportMapper.selectByReportNo(reportNo);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public TaxReport generateVatReport(Long merchantId, String reportType, LocalDate periodStart, LocalDate periodEnd) {
        if (existsReportForPeriod(merchantId, reportType, "vat", periodStart, periodEnd)) {
            throw new BusinessException("该期间已存在增值税报表");
        }

        TaxReport report = new TaxReport();
        report.setReportNo(generateReportNo());
        report.setMerchantId(merchantId);
        report.setReportType(reportType);
        report.setTaxType("vat");
        report.setReportPeriodStart(periodStart);
        report.setReportPeriodEnd(periodEnd);
        report.setStatus("draft");
        report.setIsDeleted(false);
        
        BigDecimal revenue = BigDecimal.valueOf(100000);
        BigDecimal deductibleAmount = BigDecimal.valueOf(5000);
        BigDecimal taxRate = new BigDecimal("0.06");
        
        report.setTotalRevenue(revenue);
        report.setTotalTaxableAmount(revenue);
        report.setTaxRate(taxRate);
        report.setDeductibleAmount(deductibleAmount);
        
        BigDecimal taxAmount = calculateVat(revenue, deductibleAmount, taxRate);
        report.setTaxAmount(taxAmount);
        report.setActualTaxAmount(taxAmount);
        report.setPaidTaxAmount(BigDecimal.ZERO);
        report.setUnpaidTaxAmount(taxAmount);
        
        report.setCreatedAt(LocalDateTime.now());
        report.setUpdatedAt(LocalDateTime.now());
        
        this.save(report);
        
        log.info("生成增值税报表成功: reportNo={}, merchantId={}, taxAmount={}", 
                report.getReportNo(), merchantId, taxAmount);
        
        return report;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public TaxReport generateIncomeTaxReport(Long merchantId, String reportType, LocalDate periodStart, LocalDate periodEnd) {
        if (existsReportForPeriod(merchantId, reportType, "income_tax", periodStart, periodEnd)) {
            throw new BusinessException("该期间已存在所得税报表");
        }

        TaxReport report = new TaxReport();
        report.setReportNo(generateReportNo());
        report.setMerchantId(merchantId);
        report.setReportType(reportType);
        report.setTaxType("income_tax");
        report.setReportPeriodStart(periodStart);
        report.setReportPeriodEnd(periodEnd);
        report.setStatus("draft");
        report.setIsDeleted(false);
        
        BigDecimal profit = BigDecimal.valueOf(50000);
        BigDecimal taxRate = new BigDecimal("0.25");
        
        report.setTotalRevenue(profit);
        report.setTotalTaxableAmount(profit);
        report.setTaxRate(taxRate);
        report.setDeductibleAmount(BigDecimal.ZERO);
        
        BigDecimal taxAmount = calculateIncomeTax(profit, taxRate);
        report.setTaxAmount(taxAmount);
        report.setActualTaxAmount(taxAmount);
        report.setPaidTaxAmount(BigDecimal.ZERO);
        report.setUnpaidTaxAmount(taxAmount);
        
        report.setCreatedAt(LocalDateTime.now());
        report.setUpdatedAt(LocalDateTime.now());
        
        this.save(report);
        
        log.info("生成所得税报表成功: reportNo={}, merchantId={}, taxAmount={}", 
                report.getReportNo(), merchantId, taxAmount);
        
        return report;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public TaxReport generateBusinessTaxReport(Long merchantId, String reportType, LocalDate periodStart, LocalDate periodEnd) {
        if (existsReportForPeriod(merchantId, reportType, "business_tax", periodStart, periodEnd)) {
            throw new BusinessException("该期间已存在营业税报表");
        }

        TaxReport report = new TaxReport();
        report.setReportNo(generateReportNo());
        report.setMerchantId(merchantId);
        report.setReportType(reportType);
        report.setTaxType("business_tax");
        report.setReportPeriodStart(periodStart);
        report.setReportPeriodEnd(periodEnd);
        report.setStatus("draft");
        report.setIsDeleted(false);
        
        BigDecimal revenue = BigDecimal.valueOf(80000);
        BigDecimal taxRate = new BigDecimal("0.05");
        
        report.setTotalRevenue(revenue);
        report.setTotalTaxableAmount(revenue);
        report.setTaxRate(taxRate);
        report.setDeductibleAmount(BigDecimal.ZERO);
        
        BigDecimal taxAmount = revenue.multiply(taxRate).setScale(2, RoundingMode.HALF_UP);
        report.setTaxAmount(taxAmount);
        report.setActualTaxAmount(taxAmount);
        report.setPaidTaxAmount(BigDecimal.ZERO);
        report.setUnpaidTaxAmount(taxAmount);
        
        report.setCreatedAt(LocalDateTime.now());
        report.setUpdatedAt(LocalDateTime.now());
        
        this.save(report);
        
        log.info("生成营业税报表成功: reportNo={}, merchantId={}, taxAmount={}", 
                report.getReportNo(), merchantId, taxAmount);
        
        return report;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public TaxReport submitReport(Long reportId) {
        TaxReport report = getReportDetail(reportId);
        
        if (!"draft".equals(report.getStatus())) {
            throw new BusinessException("只有草稿状态的报表可以提交");
        }

        report.setStatus("submitted");
        report.setSubmittedAt(LocalDateTime.now());
        report.setUpdatedAt(LocalDateTime.now());
        
        this.updateById(report);
        
        log.info("提交税务报表成功: reportId={}", reportId);
        return report;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public TaxReport approveReport(Long reportId, Long approverId) {
        TaxReport report = getReportDetail(reportId);
        
        if (!"submitted".equals(report.getStatus())) {
            throw new BusinessException("只有已提交状态的报表可以审核");
        }

        report.setStatus("approved");
        report.setApproverId(approverId);
        report.setApprovedAt(LocalDateTime.now());
        report.setUpdatedAt(LocalDateTime.now());
        
        this.updateById(report);
        
        log.info("审核税务报表成功: reportId={}, approverId={}", reportId, approverId);
        return report;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public TaxReport rejectReport(Long reportId, String reason) {
        TaxReport report = getReportDetail(reportId);
        
        if (!"submitted".equals(report.getStatus())) {
            throw new BusinessException("只有已提交状态的报表可以驳回");
        }

        report.setStatus("rejected");
        report.setRemark(reason);
        report.setUpdatedAt(LocalDateTime.now());
        
        this.updateById(report);
        
        log.info("驳回税务报表成功: reportId={}, reason={}", reportId, reason);
        return report;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public TaxReport payTax(Long reportId, BigDecimal paidAmount, String paymentNo) {
        TaxReport report = getReportDetail(reportId);
        
        if (!"approved".equals(report.getStatus())) {
            throw new BusinessException("只有已审核状态的报表可以缴税");
        }

        BigDecimal newPaidAmount = report.getPaidTaxAmount().add(paidAmount);
        BigDecimal newUnpaidAmount = report.getActualTaxAmount().subtract(newPaidAmount);
        
        if (newUnpaidAmount.compareTo(BigDecimal.ZERO) < 0) {
            throw new BusinessException("缴税金额超过应缴税额");
        }

        report.setPaidTaxAmount(newPaidAmount);
        report.setUnpaidTaxAmount(newUnpaidAmount);
        report.setTaxDeclarationNo(paymentNo);
        report.setUpdatedAt(LocalDateTime.now());
        
        if (newUnpaidAmount.compareTo(BigDecimal.ZERO) == 0) {
            report.setStatus("paid");
            report.setPaidAt(LocalDateTime.now());
        }
        
        this.updateById(report);
        
        log.info("缴税成功: reportId={}, paidAmount={}, paymentNo={}", reportId, paidAmount, paymentNo);
        return report;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public TaxReport cancelReport(Long reportId, String reason) {
        TaxReport report = getReportDetail(reportId);
        
        if ("paid".equals(report.getStatus())) {
            throw new BusinessException("已缴税的报表不能取消");
        }

        report.setStatus("cancelled");
        report.setRemark(reason);
        report.setUpdatedAt(LocalDateTime.now());
        
        this.updateById(report);
        
        log.info("取消税务报表成功: reportId={}, reason={}", reportId, reason);
        return report;
    }

    @Override
    public List<TaxReport> getPendingReports() {
        return taxReportMapper.selectByStatus("submitted");
    }

    @Override
    public List<TaxReport> getOverdueReports(LocalDate deadline) {
        return taxReportMapper.selectPendingDeclaration(deadline);
    }

    @Override
    public Map<String, Object> getTaxStatistics(Long merchantId, LocalDate startDate, LocalDate endDate) {
        Map<String, Object> statistics = new HashMap<>();
        
        LambdaQueryWrapper<TaxReport> wrapper = new LambdaQueryWrapper<>();
        if (merchantId != null) {
            wrapper.eq(TaxReport::getMerchantId, merchantId);
        }
        if (startDate != null) {
            wrapper.ge(TaxReport::getReportPeriodStart, startDate);
        }
        if (endDate != null) {
            wrapper.le(TaxReport::getReportPeriodEnd, endDate);
        }
        
        List<TaxReport> reports = this.list(wrapper);
        
        BigDecimal totalTax = reports.stream()
                .map(TaxReport::getTaxAmount)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        BigDecimal totalPaid = reports.stream()
                .map(TaxReport::getPaidTaxAmount)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        BigDecimal totalUnpaid = reports.stream()
                .map(TaxReport::getUnpaidTaxAmount)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        long draftCount = reports.stream().filter(r -> "draft".equals(r.getStatus())).count();
        long submittedCount = reports.stream().filter(r -> "submitted".equals(r.getStatus())).count();
        long approvedCount = reports.stream().filter(r -> "approved".equals(r.getStatus())).count();
        long paidCount = reports.stream().filter(r -> "paid".equals(r.getStatus())).count();
        
        statistics.put("totalReports", reports.size());
        statistics.put("totalTax", totalTax);
        statistics.put("totalPaid", totalPaid);
        statistics.put("totalUnpaid", totalUnpaid);
        statistics.put("draftCount", draftCount);
        statistics.put("submittedCount", submittedCount);
        statistics.put("approvedCount", approvedCount);
        statistics.put("paidCount", paidCount);
        statistics.put("taxByType", getTaxByType(merchantId, startDate, endDate));
        
        return statistics;
    }

    @Override
    public Map<String, BigDecimal> getTaxByType(Long merchantId, LocalDate startDate, LocalDate endDate) {
        Map<String, BigDecimal> result = new HashMap<>();
        
        List<TaxReport> reports = taxReportMapper.selectByReportType(null, null, startDate, endDate);
        
        Map<String, BigDecimal> grouped = reports.stream()
                .filter(r -> merchantId == null || merchantId.equals(r.getMerchantId()))
                .collect(Collectors.groupingBy(
                        TaxReport::getTaxType,
                        Collectors.reducing(BigDecimal.ZERO, 
                                r -> r.getTaxAmount() != null ? r.getTaxAmount() : BigDecimal.ZERO,
                                BigDecimal::add)
                ));
        
        result.putAll(grouped);
        return result;
    }

    @Override
    public Map<String, BigDecimal> getTaxByPeriod(Long merchantId, String reportType, LocalDate startDate, LocalDate endDate) {
        Map<String, BigDecimal> result = new HashMap<>();
        
        List<TaxReport> reports = taxReportMapper.selectByReportType(reportType, null, startDate, endDate);
        
        Map<String, BigDecimal> grouped = reports.stream()
                .filter(r -> merchantId == null || merchantId.equals(r.getMerchantId()))
                .collect(Collectors.groupingBy(
                        TaxReport::getReportType,
                        Collectors.reducing(BigDecimal.ZERO, 
                                r -> r.getTaxAmount() != null ? r.getTaxAmount() : BigDecimal.ZERO,
                                BigDecimal::add)
                ));
        
        result.putAll(grouped);
        return result;
    }

    @Override
    public List<Map<String, Object>> getTaxTrend(Long merchantId, LocalDate startDate, LocalDate endDate, String granularity) {
        List<Map<String, Object>> trend = new ArrayList<>();
        
        LambdaQueryWrapper<TaxReport> wrapper = new LambdaQueryWrapper<>();
        if (merchantId != null) {
            wrapper.eq(TaxReport::getMerchantId, merchantId);
        }
        if (startDate != null) {
            wrapper.ge(TaxReport::getReportPeriodStart, startDate);
        }
        if (endDate != null) {
            wrapper.le(TaxReport::getReportPeriodEnd, endDate);
        }
        wrapper.orderByAsc(TaxReport::getReportPeriodStart);
        
        List<TaxReport> reports = this.list(wrapper);
        
        Map<LocalDate, BigDecimal> dailyTax = reports.stream()
                .collect(Collectors.groupingBy(
                        TaxReport::getReportPeriodStart,
                        Collectors.reducing(BigDecimal.ZERO, 
                                r -> r.getTaxAmount() != null ? r.getTaxAmount() : BigDecimal.ZERO,
                                BigDecimal::add)
                ));
        
        dailyTax.forEach((date, amount) -> {
            Map<String, Object> item = new HashMap<>();
            item.put("date", date);
            item.put("amount", amount);
            trend.add(item);
        });
        
        return trend;
    }

    @Override
    public BigDecimal getTotalTaxAmount(Long merchantId, String taxType, LocalDate startDate, LocalDate endDate) {
        return taxReportMapper.sumTaxAmount(null, taxType, startDate, endDate);
    }

    @Override
    public BigDecimal getTotalPaidTax(Long merchantId, String taxType, LocalDate startDate, LocalDate endDate) {
        return taxReportMapper.sumPaidTaxAmount(null, startDate, endDate);
    }

    @Override
    public BigDecimal getTotalUnpaidTax(Long merchantId, String taxType, LocalDate startDate, LocalDate endDate) {
        BigDecimal totalTax = getTotalTaxAmount(merchantId, taxType, startDate, endDate);
        BigDecimal paidTax = getTotalPaidTax(merchantId, taxType, startDate, endDate);
        return totalTax.subtract(paidTax);
    }

    @Override
    public Integer countReports(Long merchantId, String status) {
        LambdaQueryWrapper<TaxReport> wrapper = new LambdaQueryWrapper<>();
        
        if (merchantId != null) {
            wrapper.eq(TaxReport::getMerchantId, merchantId);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(TaxReport::getStatus, status);
        }
        
        return Math.toIntExact(this.count(wrapper));
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void batchApproveReports(List<Long> reportIds, Long approverId) {
        for (Long reportId : reportIds) {
            try {
                approveReport(reportId, approverId);
            } catch (Exception e) {
                log.error("批量审核报表失败: reportId={}, error={}", reportId, e.getMessage());
            }
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void batchPayTax(List<Long> reportIds, BigDecimal totalAmount, String paymentNo) {
        BigDecimal avgAmount = totalAmount.divide(new BigDecimal(reportIds.size()), 2, RoundingMode.HALF_UP);
        
        for (Long reportId : reportIds) {
            try {
                payTax(reportId, avgAmount, paymentNo);
            } catch (Exception e) {
                log.error("批量缴税失败: reportId={}, error={}", reportId, e.getMessage());
            }
        }
    }

    @Override
    public byte[] exportTaxReport(Long reportId, String format) {
        TaxReport report = getReportDetail(reportId);
        
        StringBuilder content = new StringBuilder();
        content.append("税务报表导出\n");
        content.append("报表编号: ").append(report.getReportNo()).append("\n");
        content.append("税种: ").append(report.getTaxType()).append("\n");
        content.append("报表期间: ").append(report.getReportPeriodStart()).append(" - ").append(report.getReportPeriodEnd()).append("\n");
        content.append("应缴税额: ").append(report.getTaxAmount()).append("\n");
        content.append("已缴税额: ").append(report.getPaidTaxAmount()).append("\n");
        content.append("未缴税额: ").append(report.getUnpaidTaxAmount()).append("\n");
        
        return content.toString().getBytes();
    }

    @Override
    public byte[] exportTaxReports(List<Long> reportIds, String format) {
        StringBuilder content = new StringBuilder();
        content.append("税务报表批量导出\n\n");
        
        for (Long reportId : reportIds) {
            TaxReport report = getReportDetail(reportId);
            content.append("报表编号: ").append(report.getReportNo()).append("\n");
            content.append("税种: ").append(report.getTaxType()).append("\n");
            content.append("应缴税额: ").append(report.getTaxAmount()).append("\n");
            content.append("---\n");
        }
        
        return content.toString().getBytes();
    }

    @Override
    public Map<String, Object> generateTaxSummary(Long merchantId, Integer year) {
        Map<String, Object> summary = new HashMap<>();
        
        LocalDate startDate = LocalDate.of(year, 1, 1);
        LocalDate endDate = LocalDate.of(year, 12, 31);
        
        Map<String, Object> statistics = getTaxStatistics(merchantId, startDate, endDate);
        
        summary.put("year", year);
        summary.put("statistics", statistics);
        summary.put("taxByType", getTaxByType(merchantId, startDate, endDate));
        summary.put("taxByPeriod", getTaxByPeriod(merchantId, null, startDate, endDate));
        
        return summary;
    }

    @Override
    public String generateReportNo() {
        String dateStr = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"));
        String randomStr = String.format("%04d", new Random().nextInt(10000));
        return "TAX" + dateStr + randomStr;
    }

    @Override
    public boolean existsReportForPeriod(Long merchantId, String reportType, String taxType, LocalDate periodStart, LocalDate periodEnd) {
        LambdaQueryWrapper<TaxReport> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(TaxReport::getMerchantId, merchantId)
                .eq(TaxReport::getReportType, reportType)
                .eq(TaxReport::getTaxType, taxType)
                .eq(TaxReport::getReportPeriodStart, periodStart)
                .eq(TaxReport::getReportPeriodEnd, periodEnd)
                .ne(TaxReport::getStatus, "cancelled");
        
        return this.count(wrapper) > 0;
    }

    @Override
    public BigDecimal calculateVat(BigDecimal revenue, BigDecimal deductibleAmount, BigDecimal taxRate) {
        BigDecimal outputTax = revenue.multiply(taxRate).setScale(2, RoundingMode.HALF_UP);
        BigDecimal inputTax = deductibleAmount.multiply(taxRate).setScale(2, RoundingMode.HALF_UP);
        return outputTax.subtract(inputTax).max(BigDecimal.ZERO);
    }

    @Override
    public BigDecimal calculateIncomeTax(BigDecimal profit, BigDecimal taxRate) {
        return profit.multiply(taxRate).setScale(2, RoundingMode.HALF_UP);
    }
}
