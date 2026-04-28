package com.petshop.service.finance.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.finance.Settlement;
import com.petshop.entity.finance.SettlementDetail;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.finance.SettlementMapper;
import com.petshop.mapper.finance.SettlementDetailMapper;
import com.petshop.service.finance.MerchantSettlementService;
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
 * 商户结算服务实现类
 */
@Slf4j
@Service
public class MerchantSettlementServiceImpl extends ServiceImpl<SettlementMapper, Settlement> implements MerchantSettlementService {

    @Resource
    private SettlementMapper settlementMapper;

    @Resource
    private SettlementDetailMapper settlementDetailMapper;

    @Override
    public Page<Settlement> getSettlementPage(Long merchantId, String status, LocalDate startDate, LocalDate endDate, Integer pageNum, Integer pageSize) {
        Page<Settlement> page = new Page<>(pageNum, pageSize);
        LambdaQueryWrapper<Settlement> wrapper = new LambdaQueryWrapper<>();
        
        if (merchantId != null) {
            wrapper.eq(Settlement::getMerchantId, merchantId);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(Settlement::getStatus, status);
        }
        if (startDate != null) {
            wrapper.ge(Settlement::getSettlementPeriodStart, startDate);
        }
        if (endDate != null) {
            wrapper.le(Settlement::getSettlementPeriodEnd, endDate);
        }
        wrapper.orderByDesc(Settlement::getCreatedAt);
        
        return this.page(page, wrapper);
    }

    @Override
    public Settlement getSettlementDetail(Long settlementId) {
        Settlement settlement = this.getById(settlementId);
        if (settlement == null) {
            throw new BusinessException("结算单不存在");
        }
        return settlement;
    }

    @Override
    public Settlement getSettlementByNo(String settlementNo) {
        return settlementMapper.selectBySettlementNo(settlementNo);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Settlement generateSettlement(Long merchantId, LocalDate periodStart, LocalDate periodEnd) {
        if (existsSettlementForPeriod(merchantId, periodStart, periodEnd)) {
            throw new BusinessException("该结算周期已存在结算单");
        }

        List<SettlementDetail> details = generateSettlementDetails(merchantId, periodStart, periodEnd);
        if (details.isEmpty()) {
            throw new BusinessException("该结算周期内无订单数据");
        }

        Settlement settlement = new Settlement();
        settlement.setSettlementNo(generateSettlementNo());
        settlement.setMerchantId(merchantId);
        settlement.setSettlementPeriodStart(periodStart);
        settlement.setSettlementPeriodEnd(periodEnd);
        settlement.setStatus("pending");

        BigDecimal totalOrderAmount = BigDecimal.ZERO;
        BigDecimal totalServiceAmount = BigDecimal.ZERO;
        BigDecimal totalProductAmount = BigDecimal.ZERO;
        BigDecimal totalCommission = BigDecimal.ZERO;
        int orderCount = 0;
        int serviceOrderCount = 0;
        int productOrderCount = 0;

        for (SettlementDetail detail : details) {
            totalOrderAmount = totalOrderAmount.add(detail.getOrderAmount());
            totalCommission = totalCommission.add(detail.getCommissionAmount());
            orderCount++;

            if ("service".equals(detail.getOrderType())) {
                totalServiceAmount = totalServiceAmount.add(detail.getOrderAmount());
                serviceOrderCount++;
            } else if ("product".equals(detail.getOrderType())) {
                totalProductAmount = totalProductAmount.add(detail.getOrderAmount());
                productOrderCount++;
            }
        }

        BigDecimal settlementAmount = totalOrderAmount.subtract(totalCommission);

        settlement.setTotalOrderAmount(totalOrderAmount);
        settlement.setTotalServiceAmount(totalServiceAmount);
        settlement.setTotalProductAmount(totalProductAmount);
        settlement.setPlatformCommission(totalCommission);
        settlement.setSettlementAmount(settlementAmount);
        settlement.setOrderCount(orderCount);
        settlement.setServiceOrderCount(serviceOrderCount);
        settlement.setProductOrderCount(productOrderCount);
        settlement.setCreatedAt(LocalDateTime.now());
        settlement.setUpdatedAt(LocalDateTime.now());

        this.save(settlement);

        for (SettlementDetail detail : details) {
            detail.setSettlementId(settlement.getId());
            detail.setStatus("pending");
            detail.setCreatedAt(LocalDateTime.now());
            detail.setUpdatedAt(LocalDateTime.now());
        }
        settlementDetailMapper.batchInsert(details);

        log.info("生成结算单成功: settlementNo={}, merchantId={}, amount={}", 
                settlement.getSettlementNo(), merchantId, settlementAmount);

        return settlement;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Settlement submitSettlement(Long settlementId) {
        Settlement settlement = getSettlementDetail(settlementId);
        
        if (!"pending".equals(settlement.getStatus())) {
            throw new BusinessException("只有待提交状态的结算单可以提交");
        }

        settlement.setStatus("processing");
        settlement.setSubmittedAt(LocalDateTime.now());
        settlement.setUpdatedAt(LocalDateTime.now());
        
        this.updateById(settlement);
        
        log.info("提交结算单成功: settlementId={}", settlementId);
        return settlement;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Settlement approveSettlement(Long settlementId, String approver) {
        Settlement settlement = getSettlementDetail(settlementId);
        
        if (!"processing".equals(settlement.getStatus())) {
            throw new BusinessException("只有处理中状态的结算单可以审核");
        }

        settlement.setStatus("approved");
        settlement.setUpdatedAt(LocalDateTime.now());
        
        this.updateById(settlement);
        
        log.info("审核结算单成功: settlementId={}, approver={}", settlementId, approver);
        return settlement;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Settlement rejectSettlement(Long settlementId, String reason) {
        Settlement settlement = getSettlementDetail(settlementId);
        
        if (!"processing".equals(settlement.getStatus())) {
            throw new BusinessException("只有处理中状态的结算单可以驳回");
        }

        settlement.setStatus("rejected");
        settlement.setRemark(reason);
        settlement.setUpdatedAt(LocalDateTime.now());
        
        this.updateById(settlement);
        
        log.info("驳回结算单成功: settlementId={}, reason={}", settlementId, reason);
        return settlement;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Settlement completeSettlement(Long settlementId, String transactionNo) {
        Settlement settlement = getSettlementDetail(settlementId);
        
        if (!"approved".equals(settlement.getStatus())) {
            throw new BusinessException("只有已审核状态的结算单可以完成");
        }

        settlement.setStatus("completed");
        settlement.setTransactionNo(transactionNo);
        settlement.setCompletedAt(LocalDateTime.now());
        settlement.setUpdatedAt(LocalDateTime.now());
        
        this.updateById(settlement);
        
        LambdaQueryWrapper<SettlementDetail> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(SettlementDetail::getSettlementId, settlementId);
        List<SettlementDetail> details = settlementDetailMapper.selectList(wrapper);
        
        for (SettlementDetail detail : details) {
            detail.setStatus("settled");
            detail.setUpdatedAt(LocalDateTime.now());
            settlementDetailMapper.updateById(detail);
        }
        
        log.info("完成结算单成功: settlementId={}, transactionNo={}", settlementId, transactionNo);
        return settlement;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Settlement cancelSettlement(Long settlementId, String reason) {
        Settlement settlement = getSettlementDetail(settlementId);
        
        if ("completed".equals(settlement.getStatus())) {
            throw new BusinessException("已完成的结算单不能取消");
        }

        settlement.setStatus("cancelled");
        settlement.setRemark(reason);
        settlement.setUpdatedAt(LocalDateTime.now());
        
        this.updateById(settlement);
        
        log.info("取消结算单成功: settlementId={}, reason={}", settlementId, reason);
        return settlement;
    }

    @Override
    public List<SettlementDetail> getSettlementDetails(Long settlementId) {
        return settlementDetailMapper.selectBySettlementId(settlementId);
    }

    @Override
    public List<SettlementDetail> generateSettlementDetails(Long merchantId, LocalDate periodStart, LocalDate periodEnd) {
        List<SettlementDetail> details = new ArrayList<>();
        
        return details;
    }

    @Override
    public BigDecimal calculateSettlementAmount(Long merchantId, LocalDate periodStart, LocalDate periodEnd) {
        BigDecimal totalAmount = calculateCommission(merchantId, periodStart, periodEnd);
        return totalAmount;
    }

    @Override
    public BigDecimal calculateCommission(Long merchantId, LocalDate periodStart, LocalDate periodEnd) {
        BigDecimal commissionRate = new BigDecimal("0.10");
        return commissionRate;
    }

    @Override
    public Map<String, Object> getSettlementStatistics(Long merchantId, LocalDate startDate, LocalDate endDate) {
        Map<String, Object> statistics = new HashMap<>();
        
        LambdaQueryWrapper<Settlement> wrapper = new LambdaQueryWrapper<>();
        if (merchantId != null) {
            wrapper.eq(Settlement::getMerchantId, merchantId);
        }
        if (startDate != null) {
            wrapper.ge(Settlement::getSettlementPeriodStart, startDate);
        }
        if (endDate != null) {
            wrapper.le(Settlement::getSettlementPeriodEnd, endDate);
        }
        
        List<Settlement> settlements = this.list(wrapper);
        
        BigDecimal totalAmount = settlements.stream()
                .map(Settlement::getSettlementAmount)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        BigDecimal totalCommission = settlements.stream()
                .map(Settlement::getPlatformCommission)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        long pendingCount = settlements.stream()
                .filter(s -> "pending".equals(s.getStatus()))
                .count();
        
        long processingCount = settlements.stream()
                .filter(s -> "processing".equals(s.getStatus()))
                .count();
        
        long completedCount = settlements.stream()
                .filter(s -> "completed".equals(s.getStatus()))
                .count();
        
        statistics.put("totalSettlements", settlements.size());
        statistics.put("totalAmount", totalAmount);
        statistics.put("totalCommission", totalCommission);
        statistics.put("pendingCount", pendingCount);
        statistics.put("processingCount", processingCount);
        statistics.put("completedCount", completedCount);
        
        return statistics;
    }

    @Override
    public Map<String, BigDecimal> getSettlementSummary(Long merchantId, String status) {
        Map<String, BigDecimal> summary = new HashMap<>();
        
        BigDecimal totalAmount = getTotalSettlementAmount(merchantId, status);
        Integer count = countSettlements(merchantId, status);
        
        summary.put("totalAmount", totalAmount);
        summary.put("avgAmount", count > 0 ? totalAmount.divide(new BigDecimal(count), 2, RoundingMode.HALF_UP) : BigDecimal.ZERO);
        
        return summary;
    }

    @Override
    public List<Settlement> getPendingSettlements() {
        return settlementMapper.selectByStatus("pending");
    }

    @Override
    public List<Settlement> getOverdueSettlements(Integer days) {
        LocalDate deadline = LocalDate.now().minusDays(days);
        
        LambdaQueryWrapper<Settlement> wrapper = new LambdaQueryWrapper<>();
        wrapper.in(Settlement::getStatus, "pending", "processing")
                .le(Settlement::getSettlementPeriodEnd, deadline);
        
        return this.list(wrapper);
    }

    @Override
    public BigDecimal getTotalSettlementAmount(Long merchantId, String status) {
        return settlementMapper.sumSettlementAmount(merchantId != null ? merchantId.intValue() : null, status);
    }

    @Override
    public Integer countSettlements(Long merchantId, String status) {
        LambdaQueryWrapper<Settlement> wrapper = new LambdaQueryWrapper<>();
        
        if (merchantId != null) {
            wrapper.eq(Settlement::getMerchantId, merchantId);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(Settlement::getStatus, status);
        }
        
        return Math.toIntExact(this.count(wrapper));
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void batchApproveSettlements(List<Long> settlementIds, String approver) {
        for (Long settlementId : settlementIds) {
            try {
                approveSettlement(settlementId, approver);
            } catch (Exception e) {
                log.error("批量审核结算单失败: settlementId={}, error={}", settlementId, e.getMessage());
            }
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void batchRejectSettlements(List<Long> settlementIds, String reason) {
        for (Long settlementId : settlementIds) {
            try {
                rejectSettlement(settlementId, reason);
            } catch (Exception e) {
                log.error("批量驳回结算单失败: settlementId={}, error={}", settlementId, e.getMessage());
            }
        }
    }

    @Override
    public String generateSettlementNo() {
        String dateStr = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"));
        String randomStr = String.format("%04d", new Random().nextInt(10000));
        return "SET" + dateStr + randomStr;
    }

    @Override
    public boolean existsSettlementForPeriod(Long merchantId, LocalDate periodStart, LocalDate periodEnd) {
        LambdaQueryWrapper<Settlement> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Settlement::getMerchantId, merchantId)
                .eq(Settlement::getSettlementPeriodStart, periodStart)
                .eq(Settlement::getSettlementPeriodEnd, periodEnd)
                .ne(Settlement::getStatus, "cancelled");
        
        return this.count(wrapper) > 0;
    }
}
