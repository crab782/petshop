package com.petshop.service.finance;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.finance.PlatformIncome;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * 平台收入核算服务接口
 * 用于管理平台收入的采集、统计和分析
 */
public interface PlatformIncomeService extends IService<PlatformIncome> {

    Page<PlatformIncome> getIncomePage(String incomeType, String sourceType, Long merchantId, LocalDate startDate, LocalDate endDate, Integer pageNum, Integer pageSize);

    PlatformIncome getIncomeDetail(Long incomeId);

    PlatformIncome getIncomeByNo(String incomeNo);

    PlatformIncome createIncome(PlatformIncome income);

    PlatformIncome recordServiceOrderIncome(Long orderId, String orderNo, Long merchantId, BigDecimal orderAmount, BigDecimal commissionRate);

    PlatformIncome recordProductOrderIncome(Long orderId, String orderNo, Long merchantId, BigDecimal orderAmount, BigDecimal commissionRate);

    PlatformIncome recordAdvertisingIncome(Long adId, String adNo, Long merchantId, BigDecimal amount);

    PlatformIncome recordMembershipIncome(Long userId, String membershipNo, BigDecimal amount);

    PlatformIncome settleIncome(Long incomeId, Long settlementId);

    List<PlatformIncome> getUnsettledIncomes(LocalDate startDate, LocalDate endDate);

    Map<String, Object> getIncomeStatistics(LocalDate startDate, LocalDate endDate);

    Map<String, BigDecimal> getIncomeByType(LocalDate startDate, LocalDate endDate);

    Map<String, BigDecimal> getIncomeBySourceType(LocalDate startDate, LocalDate endDate);

    Map<String, BigDecimal> getIncomeByMerchant(Long merchantId, LocalDate startDate, LocalDate endDate);

    List<Map<String, Object>> getIncomeTrend(LocalDate startDate, LocalDate endDate, String granularity);

    List<Map<String, Object>> getIncomeRanking(LocalDate startDate, LocalDate endDate, Integer limit);

    BigDecimal getTotalIncome(LocalDate startDate, LocalDate endDate);

    BigDecimal getTotalNetIncome(LocalDate startDate, LocalDate endDate);

    BigDecimal getTotalCommission(LocalDate startDate, LocalDate endDate);

    Integer countIncomes(String incomeType, LocalDate startDate, LocalDate endDate);

    void batchSettleIncomes(List<Long> incomeIds, Long settlementId);

    String generateIncomeNo();

    boolean existsIncomeForOrder(String orderNo);
}
