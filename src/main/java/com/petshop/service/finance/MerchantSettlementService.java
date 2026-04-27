package com.petshop.service.finance;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.finance.Settlement;
import com.petshop.entity.finance.SettlementDetail;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * 商户结算服务接口
 * 用于管理商家结算单的生成、查询和处理
 */
public interface MerchantSettlementService extends IService<Settlement> {

    Page<Settlement> getSettlementPage(Long merchantId, String status, LocalDate startDate, LocalDate endDate, Integer pageNum, Integer pageSize);

    Settlement getSettlementDetail(Long settlementId);

    Settlement getSettlementByNo(String settlementNo);

    Settlement generateSettlement(Long merchantId, LocalDate periodStart, LocalDate periodEnd);

    Settlement submitSettlement(Long settlementId);

    Settlement approveSettlement(Long settlementId, String approver);

    Settlement rejectSettlement(Long settlementId, String reason);

    Settlement completeSettlement(Long settlementId, String transactionNo);

    Settlement cancelSettlement(Long settlementId, String reason);

    List<SettlementDetail> getSettlementDetails(Long settlementId);

    List<SettlementDetail> generateSettlementDetails(Long merchantId, LocalDate periodStart, LocalDate periodEnd);

    BigDecimal calculateSettlementAmount(Long merchantId, LocalDate periodStart, LocalDate periodEnd);

    BigDecimal calculateCommission(Long merchantId, LocalDate periodStart, LocalDate periodEnd);

    Map<String, Object> getSettlementStatistics(Long merchantId, LocalDate startDate, LocalDate endDate);

    Map<String, BigDecimal> getSettlementSummary(Long merchantId, String status);

    List<Settlement> getPendingSettlements();

    List<Settlement> getOverdueSettlements(Integer days);

    BigDecimal getTotalSettlementAmount(Long merchantId, String status);

    Integer countSettlements(Long merchantId, String status);

    void batchApproveSettlements(List<Long> settlementIds, String approver);

    void batchRejectSettlements(List<Long> settlementIds, String reason);

    String generateSettlementNo();

    boolean existsSettlementForPeriod(Long merchantId, LocalDate periodStart, LocalDate periodEnd);
}
