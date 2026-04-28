package com.petshop.service.finance.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.finance.PlatformIncome;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.finance.PlatformIncomeMapper;
import com.petshop.service.finance.PlatformIncomeService;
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
 * 平台收入核算服务实现类
 */
@Slf4j
@Service
public class PlatformIncomeServiceImpl extends ServiceImpl<PlatformIncomeMapper, PlatformIncome> implements PlatformIncomeService {

    @Resource
    private PlatformIncomeMapper platformIncomeMapper;

    @Override
    public Page<PlatformIncome> getIncomePage(String incomeType, String sourceType, Long merchantId, LocalDate startDate, LocalDate endDate, Integer pageNum, Integer pageSize) {
        Page<PlatformIncome> page = new Page<>(pageNum, pageSize);
        LambdaQueryWrapper<PlatformIncome> wrapper = new LambdaQueryWrapper<>();
        
        if (incomeType != null && !incomeType.isEmpty()) {
            wrapper.eq(PlatformIncome::getIncomeType, incomeType);
        }
        if (sourceType != null && !sourceType.isEmpty()) {
            wrapper.eq(PlatformIncome::getSourceType, sourceType);
        }
        if (merchantId != null) {
            wrapper.eq(PlatformIncome::getMerchantId, merchantId);
        }
        if (startDate != null) {
            wrapper.ge(PlatformIncome::getIncomeDate, startDate);
        }
        if (endDate != null) {
            wrapper.le(PlatformIncome::getIncomeDate, endDate);
        }
        wrapper.orderByDesc(PlatformIncome::getIncomeDate);
        
        return this.page(page, wrapper);
    }

    @Override
    public PlatformIncome getIncomeDetail(Long incomeId) {
        PlatformIncome income = this.getById(incomeId);
        if (income == null) {
            throw new BusinessException("收入记录不存在");
        }
        return income;
    }

    @Override
    public PlatformIncome getIncomeByNo(String incomeNo) {
        return platformIncomeMapper.selectByIncomeNo(incomeNo);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PlatformIncome createIncome(PlatformIncome income) {
        if (income.getIncomeNo() == null || income.getIncomeNo().isEmpty()) {
            income.setIncomeNo(generateIncomeNo());
        }
        
        if (income.getIncomeDate() == null) {
            income.setIncomeDate(LocalDate.now());
        }
        
        if (income.getSettlementStatus() == null) {
            income.setSettlementStatus("unsettled");
        }
        
        if (income.getNetIncome() == null && income.getIncomeAmount() != null) {
            BigDecimal taxAmount = income.getTaxAmount() != null ? income.getTaxAmount() : BigDecimal.ZERO;
            income.setNetIncome(income.getIncomeAmount().subtract(taxAmount));
        }
        
        income.setCreatedAt(LocalDateTime.now());
        income.setUpdatedAt(LocalDateTime.now());
        
        this.save(income);
        
        log.info("创建收入记录成功: incomeNo={}, type={}, amount={}", 
                income.getIncomeNo(), income.getIncomeType(), income.getIncomeAmount());
        
        return income;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PlatformIncome recordServiceOrderIncome(Long orderId, String orderNo, Long merchantId, BigDecimal orderAmount, BigDecimal commissionRate) {
        if (existsIncomeForOrder(orderNo)) {
            throw new BusinessException("该订单已记录收入");
        }

        PlatformIncome income = new PlatformIncome();
        income.setIncomeNo(generateIncomeNo());
        income.setIncomeType("commission");
        income.setSourceType("service_order");
        income.setSourceId(orderId);
        income.setMerchantId(merchantId);
        income.setOrderNo(orderNo);
        income.setIncomeDate(LocalDate.now());
        income.setSettlementStatus("unsettled");
        
        BigDecimal commissionAmount = orderAmount.multiply(commissionRate).divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);
        income.setIncomeAmount(commissionAmount);
        income.setCommissionRate(commissionRate);
        income.setNetIncome(commissionAmount);
        
        return createIncome(income);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PlatformIncome recordProductOrderIncome(Long orderId, String orderNo, Long merchantId, BigDecimal orderAmount, BigDecimal commissionRate) {
        if (existsIncomeForOrder(orderNo)) {
            throw new BusinessException("该订单已记录收入");
        }

        PlatformIncome income = new PlatformIncome();
        income.setIncomeNo(generateIncomeNo());
        income.setIncomeType("commission");
        income.setSourceType("product_order");
        income.setSourceId(orderId);
        income.setMerchantId(merchantId);
        income.setOrderNo(orderNo);
        income.setIncomeDate(LocalDate.now());
        income.setSettlementStatus("unsettled");
        
        BigDecimal commissionAmount = orderAmount.multiply(commissionRate).divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);
        income.setIncomeAmount(commissionAmount);
        income.setCommissionRate(commissionRate);
        income.setNetIncome(commissionAmount);
        
        return createIncome(income);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PlatformIncome recordAdvertisingIncome(Long adId, String adNo, Long merchantId, BigDecimal amount) {
        PlatformIncome income = new PlatformIncome();
        income.setIncomeNo(generateIncomeNo());
        income.setIncomeType("advertising");
        income.setSourceType("advertising");
        income.setSourceId(adId);
        income.setMerchantId(merchantId);
        income.setIncomeDate(LocalDate.now());
        income.setSettlementStatus("unsettled");
        income.setIncomeAmount(amount);
        income.setNetIncome(amount);
        
        return createIncome(income);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PlatformIncome recordMembershipIncome(Long userId, String membershipNo, BigDecimal amount) {
        PlatformIncome income = new PlatformIncome();
        income.setIncomeNo(generateIncomeNo());
        income.setIncomeType("membership");
        income.setSourceType("subscription");
        income.setUserId(userId);
        income.setIncomeDate(LocalDate.now());
        income.setSettlementStatus("unsettled");
        income.setIncomeAmount(amount);
        income.setNetIncome(amount);
        
        return createIncome(income);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PlatformIncome settleIncome(Long incomeId, Long settlementId) {
        PlatformIncome income = getIncomeDetail(incomeId);
        
        if ("settled".equals(income.getSettlementStatus())) {
            throw new BusinessException("该收入已结算");
        }

        income.setSettlementStatus("settled");
        income.setSettlementId(settlementId);
        income.setSettledAt(LocalDateTime.now());
        income.setUpdatedAt(LocalDateTime.now());
        
        this.updateById(income);
        
        log.info("结算收入记录成功: incomeId={}, settlementId={}", incomeId, settlementId);
        return income;
    }

    @Override
    public List<PlatformIncome> getUnsettledIncomes(LocalDate startDate, LocalDate endDate) {
        return platformIncomeMapper.selectUnsettled(startDate, endDate);
    }

    @Override
    public Map<String, Object> getIncomeStatistics(LocalDate startDate, LocalDate endDate) {
        Map<String, Object> statistics = new HashMap<>();
        
        LambdaQueryWrapper<PlatformIncome> wrapper = new LambdaQueryWrapper<>();
        if (startDate != null) {
            wrapper.ge(PlatformIncome::getIncomeDate, startDate);
        }
        if (endDate != null) {
            wrapper.le(PlatformIncome::getIncomeDate, endDate);
        }
        
        List<PlatformIncome> incomes = this.list(wrapper);
        
        BigDecimal totalIncome = incomes.stream()
                .map(PlatformIncome::getIncomeAmount)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        BigDecimal totalNetIncome = incomes.stream()
                .map(PlatformIncome::getNetIncome)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        BigDecimal totalCommission = incomes.stream()
                .filter(i -> "commission".equals(i.getIncomeType()))
                .map(PlatformIncome::getIncomeAmount)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        long unsettledCount = incomes.stream()
                .filter(i -> "unsettled".equals(i.getSettlementStatus()))
                .count();
        
        long settledCount = incomes.stream()
                .filter(i -> "settled".equals(i.getSettlementStatus()))
                .count();
        
        statistics.put("totalIncome", totalIncome);
        statistics.put("totalNetIncome", totalNetIncome);
        statistics.put("totalCommission", totalCommission);
        statistics.put("totalRecords", incomes.size());
        statistics.put("unsettledCount", unsettledCount);
        statistics.put("settledCount", settledCount);
        statistics.put("incomeByType", getIncomeByType(startDate, endDate));
        statistics.put("incomeBySource", getIncomeBySourceType(startDate, endDate));
        
        return statistics;
    }

    @Override
    public Map<String, BigDecimal> getIncomeByType(LocalDate startDate, LocalDate endDate) {
        Map<String, BigDecimal> result = new HashMap<>();
        
        List<PlatformIncome> incomes = platformIncomeMapper.selectByIncomeType(null, startDate, endDate);
        
        Map<String, BigDecimal> grouped = incomes.stream()
                .collect(Collectors.groupingBy(
                        PlatformIncome::getIncomeType,
                        Collectors.reducing(BigDecimal.ZERO, 
                                i -> i.getIncomeAmount() != null ? i.getIncomeAmount() : BigDecimal.ZERO,
                                BigDecimal::add)
                ));
        
        result.putAll(grouped);
        return result;
    }

    @Override
    public Map<String, BigDecimal> getIncomeBySourceType(LocalDate startDate, LocalDate endDate) {
        Map<String, BigDecimal> result = new HashMap<>();
        
        List<PlatformIncome> incomes = platformIncomeMapper.selectBySourceType(null, startDate, endDate);
        
        Map<String, BigDecimal> grouped = incomes.stream()
                .collect(Collectors.groupingBy(
                        PlatformIncome::getSourceType,
                        Collectors.reducing(BigDecimal.ZERO, 
                                i -> i.getIncomeAmount() != null ? i.getIncomeAmount() : BigDecimal.ZERO,
                                BigDecimal::add)
                ));
        
        result.putAll(grouped);
        return result;
    }

    @Override
    public Map<String, BigDecimal> getIncomeByMerchant(Long merchantId, LocalDate startDate, LocalDate endDate) {
        Map<String, BigDecimal> result = new HashMap<>();
        
        List<PlatformIncome> incomes = platformIncomeMapper.selectByMerchantId(merchantId, startDate, endDate);
        
        BigDecimal totalIncome = incomes.stream()
                .map(PlatformIncome::getIncomeAmount)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        result.put("totalIncome", totalIncome);
        result.put("recordCount", new BigDecimal(incomes.size()));
        
        return result;
    }

    @Override
    public List<Map<String, Object>> getIncomeTrend(LocalDate startDate, LocalDate endDate, String granularity) {
        List<Map<String, Object>> trend = new ArrayList<>();
        
        LambdaQueryWrapper<PlatformIncome> wrapper = new LambdaQueryWrapper<>();
        if (startDate != null) {
            wrapper.ge(PlatformIncome::getIncomeDate, startDate);
        }
        if (endDate != null) {
            wrapper.le(PlatformIncome::getIncomeDate, endDate);
        }
        wrapper.orderByAsc(PlatformIncome::getIncomeDate);
        
        List<PlatformIncome> incomes = this.list(wrapper);
        
        Map<LocalDate, BigDecimal> dailyIncome = incomes.stream()
                .collect(Collectors.groupingBy(
                        PlatformIncome::getIncomeDate,
                        Collectors.reducing(BigDecimal.ZERO, 
                                i -> i.getIncomeAmount() != null ? i.getIncomeAmount() : BigDecimal.ZERO,
                                BigDecimal::add)
                ));
        
        dailyIncome.forEach((date, amount) -> {
            Map<String, Object> item = new HashMap<>();
            item.put("date", date);
            item.put("amount", amount);
            trend.add(item);
        });
        
        return trend;
    }

    @Override
    public List<Map<String, Object>> getIncomeRanking(LocalDate startDate, LocalDate endDate, Integer limit) {
        List<Map<String, Object>> ranking = new ArrayList<>();
        
        LambdaQueryWrapper<PlatformIncome> wrapper = new LambdaQueryWrapper<>();
        if (startDate != null) {
            wrapper.ge(PlatformIncome::getIncomeDate, startDate);
        }
        if (endDate != null) {
            wrapper.le(PlatformIncome::getIncomeDate, endDate);
        }
        wrapper.isNotNull(PlatformIncome::getMerchantId);
        
        List<PlatformIncome> incomes = this.list(wrapper);
        
        Map<Long, BigDecimal> merchantIncome = incomes.stream()
                .collect(Collectors.groupingBy(
                        PlatformIncome::getMerchantId,
                        Collectors.reducing(BigDecimal.ZERO, 
                                i -> i.getIncomeAmount() != null ? i.getIncomeAmount() : BigDecimal.ZERO,
                                BigDecimal::add)
                ));
        
        merchantIncome.entrySet().stream()
                .sorted(Map.Entry.<Long, BigDecimal>comparingByValue().reversed())
                .limit(limit != null ? limit : 10)
                .forEach(entry -> {
                    Map<String, Object> item = new HashMap<>();
                    item.put("merchantId", entry.getKey());
                    item.put("totalIncome", entry.getValue());
                    ranking.add(item);
                });
        
        return ranking;
    }

    @Override
    public BigDecimal getTotalIncome(LocalDate startDate, LocalDate endDate) {
        return platformIncomeMapper.sumIncomeAmount(null, startDate, endDate);
    }

    @Override
    public BigDecimal getTotalNetIncome(LocalDate startDate, LocalDate endDate) {
        return platformIncomeMapper.sumNetIncome(null, startDate, endDate);
    }

    @Override
    public BigDecimal getTotalCommission(LocalDate startDate, LocalDate endDate) {
        return platformIncomeMapper.sumIncomeAmount("commission", startDate, endDate);
    }

    @Override
    public Integer countIncomes(String incomeType, LocalDate startDate, LocalDate endDate) {
        return platformIncomeMapper.countByIncomeType(incomeType, startDate, endDate);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void batchSettleIncomes(List<Long> incomeIds, Long settlementId) {
        for (Long incomeId : incomeIds) {
            try {
                settleIncome(incomeId, settlementId);
            } catch (Exception e) {
                log.error("批量结算收入失败: incomeId={}, error={}", incomeId, e.getMessage());
            }
        }
    }

    @Override
    public String generateIncomeNo() {
        String dateStr = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"));
        String randomStr = String.format("%04d", new Random().nextInt(10000));
        return "INC" + dateStr + randomStr;
    }

    @Override
    public boolean existsIncomeForOrder(String orderNo) {
        LambdaQueryWrapper<PlatformIncome> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PlatformIncome::getOrderNo, orderNo);
        
        return this.count(wrapper) > 0;
    }
}
