package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.RevenueReportDTO;
import com.petshop.dto.RevenueSummaryRequest;
import com.petshop.entity.Merchant;
import com.petshop.entity.PlatformRevenue;
import com.petshop.entity.TaxFiling;
import com.petshop.mapper.MerchantMapper;
import com.petshop.mapper.PlatformRevenueMapper;
import com.petshop.mapper.TaxFilingMapper;
import com.petshop.service.PlatformRevenueService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.temporal.TemporalAdjusters;
import java.util.*;

/**
 * 平台营收服务实现类
 */
@Service
public class PlatformRevenueServiceImpl implements PlatformRevenueService {

    @Autowired
    private PlatformRevenueMapper platformRevenueMapper;

    @Autowired
    private TaxFilingMapper taxFilingMapper;

    @Autowired
    private MerchantMapper merchantMapper;

    private static final Map<Integer, String> REVENUE_TYPE_NAMES = new HashMap<>();
    static {
        REVENUE_TYPE_NAMES.put(1, "服务订单佣金");
        REVENUE_TYPE_NAMES.put(2, "商品订单佣金");
        REVENUE_TYPE_NAMES.put(3, "广告收入");
        REVENUE_TYPE_NAMES.put(4, "会员收入");
        REVENUE_TYPE_NAMES.put(5, "其他收入");
    }

    @Override
    @Transactional
    public PlatformRevenue recordRevenue(PlatformRevenue revenue) {
        if (revenue.getRevenueDate() == null) {
            revenue.setRevenueDate(LocalDateTime.now());
        }
        if (revenue.getSettlementStatus() == null) {
            revenue.setSettlementStatus(0);
        }
        if (revenue.getCreatedAt() == null) {
            revenue.setCreatedAt(LocalDateTime.now());
        }
        revenue.setUpdatedAt(LocalDateTime.now());

        if (revenue.getActualRevenue() == null && revenue.getCommissionAmount() != null) {
            BigDecimal refundAmount = revenue.getRefundAmount() != null ? revenue.getRefundAmount() : BigDecimal.ZERO;
            revenue.setActualRevenue(revenue.getCommissionAmount().subtract(refundAmount));
        }

        platformRevenueMapper.insert(revenue);
        return revenue;
    }

    @Override
    public Map<String, Object> getRevenueSummary(RevenueSummaryRequest request) {
        Map<String, Object> result = new HashMap<>();

        LambdaQueryWrapper<PlatformRevenue> wrapper = buildQueryWrapper(request);

        BigDecimal totalRevenue = BigDecimal.ZERO;
        List<PlatformRevenue> revenues = platformRevenueMapper.selectList(wrapper);
        for (PlatformRevenue revenue : revenues) {
            if (revenue.getActualRevenue() != null) {
                totalRevenue = totalRevenue.add(revenue.getActualRevenue());
            }
        }

        result.put("totalRevenue", totalRevenue);
        result.put("recordCount", revenues.size());

        BigDecimal totalOrderAmount = BigDecimal.ZERO;
        BigDecimal totalCommission = BigDecimal.ZERO;
        BigDecimal totalRefund = BigDecimal.ZERO;
        int serviceOrderCount = 0;
        int productOrderCount = 0;

        for (PlatformRevenue revenue : revenues) {
            if (revenue.getOrderAmount() != null) {
                totalOrderAmount = totalOrderAmount.add(revenue.getOrderAmount());
            }
            if (revenue.getCommissionAmount() != null) {
                totalCommission = totalCommission.add(revenue.getCommissionAmount());
            }
            if (revenue.getRefundAmount() != null) {
                totalRefund = totalRefund.add(revenue.getRefundAmount());
            }
            if (revenue.getOrderType() != null) {
                if (revenue.getOrderType() == 1) {
                    serviceOrderCount++;
                } else if (revenue.getOrderType() == 2) {
                    productOrderCount++;
                }
            }
        }

        result.put("totalOrderAmount", totalOrderAmount);
        result.put("totalCommission", totalCommission);
        result.put("totalRefund", totalRefund);
        result.put("serviceOrderCount", serviceOrderCount);
        result.put("productOrderCount", productOrderCount);

        if (Boolean.TRUE.equals(request.getGroupByType())) {
            List<Map<String, Object>> typeSummary = platformRevenueMapper.sumByType(
                    request.getStartTime(), request.getEndTime());
            result.put("revenueByType", typeSummary);
        }

        if (Boolean.TRUE.equals(request.getGroupByMerchant())) {
            List<Map<String, Object>> merchantSummary = platformRevenueMapper.sumByMerchant(
                    request.getStartTime(), request.getEndTime());
            enrichMerchantNames(merchantSummary);
            result.put("revenueByMerchant", merchantSummary);
        }

        if (Boolean.TRUE.equals(request.getGroupByDate())) {
            List<Map<String, Object>> dateSummary = platformRevenueMapper.sumByDate(
                    request.getStartTime(), request.getEndTime());
            result.put("revenueByDate", dateSummary);
        }

        return result;
    }

    @Override
    public RevenueReportDTO generateRevenueReport(String period) {
        RevenueReportDTO report = new RevenueReportDTO();
        report.setPeriod(period);
        report.setGeneratedTime(LocalDateTime.now());

        LocalDateTime startTime;
        LocalDateTime endTime;

        String[] parts = period.split("-");
        String periodType = parts[0];
        String periodValue = parts.length > 1 ? parts[1] : "";

        switch (periodType.toLowerCase()) {
            case "daily":
                startTime = LocalDateTime.parse(periodValue + " 00:00:00",
                        DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"));
                endTime = startTime.plusDays(1).minusSeconds(1);
                break;
            case "weekly":
                int year = Integer.parseInt(periodValue.substring(0, 4));
                int week = Integer.parseInt(periodValue.substring(5));
                startTime = LocalDateTime.now()
                        .withYear(year)
                        .with(java.time.temporal.WeekFields.ISO.dayOfWeek(), 1)
                        .with(java.time.temporal.WeekFields.ISO.weekOfWeekBasedYear(), week);
                endTime = startTime.plusDays(7).minusSeconds(1);
                break;
            case "monthly":
                year = Integer.parseInt(periodValue.substring(0, 4));
                int month = Integer.parseInt(periodValue.substring(5));
                startTime = LocalDateTime.of(year, month, 1, 0, 0, 0);
                endTime = startTime.with(TemporalAdjusters.lastDayOfMonth())
                        .withHour(23).withMinute(59).withSecond(59);
                break;
            case "yearly":
                year = Integer.parseInt(periodValue);
                startTime = LocalDateTime.of(year, 1, 1, 0, 0, 0);
                endTime = LocalDateTime.of(year, 12, 31, 23, 59, 59);
                break;
            default:
                throw new IllegalArgumentException("不支持的报表周期类型: " + periodType);
        }

        report.setPeriodStartTime(startTime);
        report.setPeriodEndTime(endTime);

        BigDecimal totalRevenue = platformRevenueMapper.sumTotalRevenue(startTime, endTime);
        report.setTotalRevenue(totalRevenue);

        List<Map<String, Object>> typeRevenues = platformRevenueMapper.sumByType(startTime, endTime);
        Map<Integer, BigDecimal> typeAmountMap = new HashMap<>();
        for (Map<String, Object> typeRevenue : typeRevenues) {
            Integer type = (Integer) typeRevenue.get("revenue_type");
            BigDecimal amount = (BigDecimal) typeRevenue.get("amount");
            typeAmountMap.put(type, amount);
        }

        report.setServiceCommissionRevenue(typeAmountMap.getOrDefault(1, BigDecimal.ZERO));
        report.setProductCommissionRevenue(typeAmountMap.getOrDefault(2, BigDecimal.ZERO));
        report.setAdvertisingRevenue(typeAmountMap.getOrDefault(3, BigDecimal.ZERO));
        report.setMembershipRevenue(typeAmountMap.getOrDefault(4, BigDecimal.ZERO));
        report.setOtherRevenue(typeAmountMap.getOrDefault(5, BigDecimal.ZERO));

        report.setServiceOrderCount(platformRevenueMapper.countOrders(startTime, endTime, 1));
        report.setProductOrderCount(platformRevenueMapper.countOrders(startTime, endTime, 2));
        report.setTotalRefundAmount(platformRevenueMapper.sumRefundAmount(startTime, endTime));
        report.setRefundOrderCount(platformRevenueMapper.countRefundOrders(startTime, endTime));
        report.setActiveMerchantCount(platformRevenueMapper.countActiveMerchants(startTime, endTime));

        List<RevenueReportDTO.TypeRevenueDTO> revenueByType = new ArrayList<>();
        for (Map<String, Object> typeRevenue : typeRevenues) {
            RevenueReportDTO.TypeRevenueDTO dto = new RevenueReportDTO.TypeRevenueDTO();
            dto.setRevenueType((Integer) typeRevenue.get("revenue_type"));
            dto.setRevenueTypeName(REVENUE_TYPE_NAMES.getOrDefault(dto.getRevenueType(), "未知类型"));
            dto.setAmount((BigDecimal) typeRevenue.get("amount"));
            dto.setOrderCount(((Number) typeRevenue.get("count")).intValue());
            if (totalRevenue.compareTo(BigDecimal.ZERO) > 0) {
                dto.setPercentage(dto.getAmount()
                        .divide(totalRevenue, 4, RoundingMode.HALF_UP)
                        .multiply(new BigDecimal("100")));
            } else {
                dto.setPercentage(BigDecimal.ZERO);
            }
            revenueByType.add(dto);
        }
        report.setRevenueByType(revenueByType);

        List<Map<String, Object>> dailyRevenues = platformRevenueMapper.sumByDate(startTime, endTime);
        List<RevenueReportDTO.DailyRevenueDTO> revenueByDate = new ArrayList<>();
        for (Map<String, Object> dailyRevenue : dailyRevenues) {
            RevenueReportDTO.DailyRevenueDTO dto = new RevenueReportDTO.DailyRevenueDTO();
            dto.setDate(dailyRevenue.get("date").toString());
            dto.setAmount((BigDecimal) dailyRevenue.get("amount"));
            dto.setOrderCount(((Number) dailyRevenue.get("order_count")).intValue());
            dto.setRefundAmount((BigDecimal) dailyRevenue.get("refund_amount"));
            revenueByDate.add(dto);
        }
        report.setRevenueByDate(revenueByDate);

        List<Map<String, Object>> merchantRevenues = platformRevenueMapper.sumByMerchant(startTime, endTime);
        List<RevenueReportDTO.MerchantRevenueDTO> revenueByMerchant = new ArrayList<>();
        for (Map<String, Object> merchantRevenue : merchantRevenues) {
            RevenueReportDTO.MerchantRevenueDTO dto = new RevenueReportDTO.MerchantRevenueDTO();
            dto.setMerchantId(((Number) merchantRevenue.get("merchant_id")).longValue());
            dto.setAmount((BigDecimal) merchantRevenue.get("amount"));
            dto.setOrderCount(((Number) merchantRevenue.get("order_count")).intValue());
            dto.setCommissionAmount((BigDecimal) merchantRevenue.get("commission_amount"));

            Merchant merchant = merchantMapper.selectById(dto.getMerchantId());
            dto.setMerchantName(merchant != null ? merchant.getName() : "未知商家");

            revenueByMerchant.add(dto);
        }
        report.setRevenueByMerchant(revenueByMerchant);

        return report;
    }

    @Override
    @Transactional
    public TaxFiling generateTaxFilingData(String period) {
        TaxFiling existing = taxFilingMapper.findByFilingPeriod(period);
        if (existing != null) {
            return existing;
        }

        int year = Integer.parseInt(period.substring(0, 4));
        int month = Integer.parseInt(period.substring(5));
        LocalDateTime startTime = LocalDateTime.of(year, month, 1, 0, 0, 0);
        LocalDateTime endTime = startTime.with(TemporalAdjusters.lastDayOfMonth())
                .withHour(23).withMinute(59).withSecond(59);

        TaxFiling taxFiling = new TaxFiling();
        taxFiling.setFilingPeriod(period);
        taxFiling.setFilingType(1);
        taxFiling.setFilingStatus(0);
        taxFiling.setCreatedAt(LocalDateTime.now());
        taxFiling.setUpdatedAt(LocalDateTime.now());

        List<Map<String, Object>> typeRevenues = platformRevenueMapper.sumByType(startTime, endTime);
        BigDecimal totalIncome = BigDecimal.ZERO;
        BigDecimal commissionIncome = BigDecimal.ZERO;
        BigDecimal advertisingIncome = BigDecimal.ZERO;
        BigDecimal membershipIncome = BigDecimal.ZERO;
        BigDecimal otherIncome = BigDecimal.ZERO;

        for (Map<String, Object> typeRevenue : typeRevenues) {
            Integer type = (Integer) typeRevenue.get("revenue_type");
            BigDecimal amount = (BigDecimal) typeRevenue.get("amount");
            totalIncome = totalIncome.add(amount);

            switch (type) {
                case 1:
                case 2:
                    commissionIncome = commissionIncome.add(amount);
                    break;
                case 3:
                    advertisingIncome = advertisingIncome.add(amount);
                    break;
                case 4:
                    membershipIncome = membershipIncome.add(amount);
                    break;
                case 5:
                    otherIncome = otherIncome.add(amount);
                    break;
            }
        }

        taxFiling.setTaxableIncome(totalIncome);
        taxFiling.setSalesAmount(totalIncome);
        taxFiling.setServiceIncome(commissionIncome);
        taxFiling.setProductIncome(BigDecimal.ZERO);
        taxFiling.setCommissionIncome(commissionIncome);
        taxFiling.setAdvertisingIncome(advertisingIncome);
        taxFiling.setMembershipIncome(membershipIncome);
        taxFiling.setOtherIncome(otherIncome);

        taxFiling.setDeductibleCost(BigDecimal.ZERO);
        taxFiling.setDeductibleExpense(BigDecimal.ZERO);

        BigDecimal taxableAmount = totalIncome;
        taxFiling.setTaxableAmount(taxableAmount);

        BigDecimal taxRate = new BigDecimal("6.00");
        taxFiling.setTaxRate(taxRate);

        BigDecimal taxPayable = taxableAmount.multiply(taxRate)
                .divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);
        taxFiling.setTaxPayable(taxPayable);

        taxFiling.setPrepaidTax(BigDecimal.ZERO);
        taxFiling.setTaxBalance(taxPayable);

        taxFilingMapper.insert(taxFiling);
        return taxFiling;
    }

    @Override
    public List<PlatformRevenue> getRevenueByType(String revenueType, LocalDateTime startTime, LocalDateTime endTime) {
        LambdaQueryWrapper<PlatformRevenue> wrapper = new LambdaQueryWrapper<>();
        wrapper.ge(PlatformRevenue::getRevenueDate, startTime)
                .le(PlatformRevenue::getRevenueDate, endTime);

        if (revenueType != null && !revenueType.isEmpty()) {
            try {
                Integer type = Integer.parseInt(revenueType);
                wrapper.eq(PlatformRevenue::getRevenueType, type);
            } catch (NumberFormatException e) {
                throw new IllegalArgumentException("无效的营收类型: " + revenueType);
            }
        }

        wrapper.orderByDesc(PlatformRevenue::getRevenueDate);
        return platformRevenueMapper.selectList(wrapper);
    }

    @Override
    public PlatformRevenue getById(Long id) {
        return platformRevenueMapper.selectById(id);
    }

    @Override
    public Map<String, Object> getRevenuePage(LocalDateTime startTime, LocalDateTime endTime,
                                               Integer revenueType, Integer pageNum, Integer pageSize) {
        Page<PlatformRevenue> page = new Page<>(pageNum, pageSize);
        LambdaQueryWrapper<PlatformRevenue> wrapper = new LambdaQueryWrapper<>();

        if (startTime != null) {
            wrapper.ge(PlatformRevenue::getRevenueDate, startTime);
        }
        if (endTime != null) {
            wrapper.le(PlatformRevenue::getRevenueDate, endTime);
        }
        if (revenueType != null) {
            wrapper.eq(PlatformRevenue::getRevenueType, revenueType);
        }

        wrapper.orderByDesc(PlatformRevenue::getRevenueDate);

        Page<PlatformRevenue> resultPage = platformRevenueMapper.selectPage(page, wrapper);

        Map<String, Object> result = new HashMap<>();
        result.put("list", resultPage.getRecords());
        result.put("total", resultPage.getTotal());
        result.put("pageNum", pageNum);
        result.put("pageSize", pageSize);

        return result;
    }

    @Override
    @Transactional
    public PlatformRevenue updateRevenue(PlatformRevenue revenue) {
        PlatformRevenue existing = platformRevenueMapper.selectById(revenue.getId());
        if (existing == null) {
            throw new RuntimeException("营收记录不存在");
        }

        revenue.setUpdatedAt(LocalDateTime.now());
        platformRevenueMapper.updateById(revenue);
        return platformRevenueMapper.selectById(revenue.getId());
    }

    @Override
    @Transactional
    public boolean deleteRevenue(Long id) {
        return platformRevenueMapper.deleteById(id) > 0;
    }

    @Override
    public List<Map<String, Object>> getRevenueTrend(Integer days) {
        LocalDateTime endTime = LocalDateTime.now();
        LocalDateTime startTime = endTime.minusDays(days);
        return platformRevenueMapper.sumByDate(startTime, endTime);
    }

    @Override
    public TaxFiling getTaxFiling(String period) {
        return taxFilingMapper.findByFilingPeriod(period);
    }

    @Override
    @Transactional
    public TaxFiling updateTaxFilingStatus(Long id, Integer status, String remark) {
        TaxFiling taxFiling = taxFilingMapper.selectById(id);
        if (taxFiling == null) {
            throw new RuntimeException("税务申报记录不存在");
        }

        taxFiling.setFilingStatus(status);
        taxFiling.setAuditRemark(remark);
        taxFiling.setAuditTime(LocalDateTime.now());
        taxFiling.setUpdatedAt(LocalDateTime.now());

        taxFilingMapper.updateById(taxFiling);
        return taxFiling;
    }

    private LambdaQueryWrapper<PlatformRevenue> buildQueryWrapper(RevenueSummaryRequest request) {
        LambdaQueryWrapper<PlatformRevenue> wrapper = new LambdaQueryWrapper<>();
        wrapper.ge(PlatformRevenue::getRevenueDate, request.getStartTime())
                .le(PlatformRevenue::getRevenueDate, request.getEndTime());

        if (request.getRevenueType() != null) {
            wrapper.eq(PlatformRevenue::getRevenueType, request.getRevenueType());
        }
        if (request.getMerchantId() != null) {
            wrapper.eq(PlatformRevenue::getMerchantId, request.getMerchantId());
        }
        if (request.getSettlementStatus() != null) {
            wrapper.eq(PlatformRevenue::getSettlementStatus, request.getSettlementStatus());
        }

        return wrapper;
    }

    private void enrichMerchantNames(List<Map<String, Object>> merchantSummary) {
        for (Map<String, Object> item : merchantSummary) {
            Long merchantId = ((Number) item.get("merchant_id")).longValue();
            Merchant merchant = merchantMapper.selectById(merchantId);
            item.put("merchantName", merchant != null ? merchant.getName() : "未知商家");
        }
    }
}
