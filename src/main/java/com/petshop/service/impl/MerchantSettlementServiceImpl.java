package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.SettlementConfirmRequest;
import com.petshop.entity.MerchantSettlement;
import com.petshop.mapper.MerchantSettlementMapper;
import com.petshop.service.MerchantSettlementService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class MerchantSettlementServiceImpl implements MerchantSettlementService {

    @Autowired
    private MerchantSettlementMapper merchantSettlementMapper;

    private static final BigDecimal DEFAULT_COMMISSION_RATE = new BigDecimal("0.05");

    @Override
    @Transactional
    public MerchantSettlement generateMonthlySettlement(Long merchantId, String period) {
        MerchantSettlement existing = merchantSettlementMapper.selectByMerchantIdAndPeriod(merchantId, period);
        if (existing != null) {
            throw new RuntimeException("该商家在" + period + "的结算单已存在");
        }

        BigDecimal totalOrderAmount = calculateOrderAmount(merchantId, period);
        Integer orderCount = calculateOrderCount(merchantId, period);
        BigDecimal platformCommission = totalOrderAmount.multiply(DEFAULT_COMMISSION_RATE).setScale(2, RoundingMode.HALF_UP);
        BigDecimal settlementAmount = totalOrderAmount.subtract(platformCommission).setScale(2, RoundingMode.HALF_UP);

        MerchantSettlement settlement = new MerchantSettlement();
        settlement.setMerchantId(merchantId);
        settlement.setPeriod(period);
        settlement.setTotalOrderAmount(totalOrderAmount);
        settlement.setPlatformCommission(platformCommission);
        settlement.setSettlementAmount(settlementAmount);
        settlement.setOrderCount(orderCount);
        settlement.setStatus("pending");
        settlement.setObjectionStatus("none");
        settlement.setCreatedAt(LocalDateTime.now());
        settlement.setUpdatedAt(LocalDateTime.now());

        merchantSettlementMapper.insert(settlement);
        return settlement;
    }

    @Override
    @Transactional
    public MerchantSettlement confirmSettlement(Long settlementId, SettlementConfirmRequest request) {
        MerchantSettlement settlement = merchantSettlementMapper.selectById(settlementId);
        if (settlement == null) {
            throw new RuntimeException("结算单不存在");
        }

        if (!"pending".equals(settlement.getStatus())) {
            throw new RuntimeException("只有待确认状态的结算单才能确认");
        }

        if ("pending".equals(settlement.getObjectionStatus())) {
            throw new RuntimeException("结算单存在待处理的异议，请先处理异议");
        }

        settlement.setStatus("confirmed");
        settlement.setConfirmTime(LocalDateTime.now());
        settlement.setConfirmBy(request.getConfirmBy());
        settlement.setRemark(request.getRemark());
        settlement.setUpdatedAt(LocalDateTime.now());

        merchantSettlementMapper.updateById(settlement);
        return settlement;
    }

    @Override
    @Transactional
    public MerchantSettlement raiseObjection(Long settlementId, String reason) {
        MerchantSettlement settlement = merchantSettlementMapper.selectById(settlementId);
        if (settlement == null) {
            throw new RuntimeException("结算单不存在");
        }

        if (!"pending".equals(settlement.getStatus())) {
            throw new RuntimeException("只有待确认状态的结算单才能提出异议");
        }

        if ("pending".equals(settlement.getObjectionStatus())) {
            throw new RuntimeException("已存在待处理的异议");
        }

        settlement.setObjectionReason(reason);
        settlement.setObjectionTime(LocalDateTime.now());
        settlement.setObjectionStatus("pending");
        settlement.setUpdatedAt(LocalDateTime.now());

        merchantSettlementMapper.updateById(settlement);
        return settlement;
    }

    @Override
    public MerchantSettlement getSettlementById(Long settlementId) {
        MerchantSettlement settlement = merchantSettlementMapper.selectById(settlementId);
        if (settlement == null) {
            throw new RuntimeException("结算单不存在");
        }
        return settlement;
    }

    @Override
    public List<MerchantSettlement> getSettlementsByMerchant(Long merchantId) {
        LambdaQueryWrapper<MerchantSettlement> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(MerchantSettlement::getMerchantId, merchantId)
               .orderByDesc(MerchantSettlement::getPeriod);
        return merchantSettlementMapper.selectList(wrapper);
    }

    @Override
    public List<MerchantSettlement> getSettlementsByMerchantAndStatus(Long merchantId, String status) {
        LambdaQueryWrapper<MerchantSettlement> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(MerchantSettlement::getMerchantId, merchantId)
               .eq(MerchantSettlement::getStatus, status)
               .orderByDesc(MerchantSettlement::getPeriod);
        return merchantSettlementMapper.selectList(wrapper);
    }

    @Override
    @Transactional
    public void handleObjection(Long settlementId, String status, String result) {
        MerchantSettlement settlement = merchantSettlementMapper.selectById(settlementId);
        if (settlement == null) {
            throw new RuntimeException("结算单不存在");
        }

        if (!"pending".equals(settlement.getObjectionStatus())) {
            throw new RuntimeException("没有待处理的异议");
        }

        settlement.setObjectionStatus(status);
        settlement.setObjectionHandleResult(result);
        settlement.setObjectionHandleTime(LocalDateTime.now());
        settlement.setUpdatedAt(LocalDateTime.now());

        if ("resolved".equals(status)) {
            settlement.setStatus("confirmed");
            settlement.setConfirmTime(LocalDateTime.now());
        }

        merchantSettlementMapper.updateById(settlement);
    }

    private BigDecimal calculateOrderAmount(Long merchantId, String period) {
        return new BigDecimal("10000.00");
    }

    private Integer calculateOrderCount(Long merchantId, String period) {
        return 50;
    }
}
