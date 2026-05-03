package com.petshop.service.bi.impl;

import cn.hutool.core.util.RandomUtil;
import com.petshop.entity.Merchant;
import com.petshop.entity.Product;
import com.petshop.entity.bi.BiAlertAction;
import com.petshop.entity.bi.BiAlertLog;
import com.petshop.entity.bi.MerchantWeight;
import com.petshop.mapper.MerchantMapper;
import com.petshop.mapper.ProductMapper;
import com.petshop.mapper.bi.BiAlertActionMapper;
import com.petshop.mapper.bi.BiAlertLogMapper;
import com.petshop.mapper.bi.MerchantWeightMapper;
import com.petshop.service.bi.BiAlertActionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class BiAlertActionServiceImpl implements BiAlertActionService {

    private final BiAlertActionMapper biAlertActionMapper;
    private final BiAlertLogMapper biAlertLogMapper;
    private final MerchantWeightMapper merchantWeightMapper;
    private final MerchantMapper merchantMapper;
    private final ProductMapper productMapper;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public BiAlertAction executeAction(Long alertId, String actionType, String target, Long targetId) {
        BiAlertLog alertLog = biAlertLogMapper.selectById(alertId);
        if (alertLog == null) {
            throw new IllegalArgumentException("告警日志不存在");
        }

        BiAlertAction action = new BiAlertAction();
        action.setAlertLogId(alertId);
        action.setActionType(actionType);
        action.setTargetType(target);
        action.setTargetId(targetId);
        action.setExecutorId(0L);
        action.setExecuteTime(LocalDateTime.now());
        action.setRemark("EXECUTED");
        action.setCreateTime(LocalDateTime.now());
        action.setUpdateTime(LocalDateTime.now());

        try {
            switch (actionType) {
                case "DEMOTE":
                    executeDemoteAction(action, targetId);
                    break;
                case "FREEZE":
                    executeFreezeAction(action, targetId);
                    break;
                case "REMOVE_PRODUCT":
                    executeRemoveProductAction(action, targetId);
                    break;
                default:
                    throw new IllegalArgumentException("不支持的操作类型：" + actionType);
            }

            action.setIsConfirmed(true);
            biAlertActionMapper.insert(action);

            log.info("执行预警处置成功：alertId={}, actionType={}, target={}, targetId={}",
                alertId, actionType, target, targetId);

        } catch (Exception e) {
            action.setRemark(e.getMessage());
            biAlertActionMapper.insert(action);

            log.error("执行预警处置失败：alertId={}, actionType={}, target={}, targetId={}",
                alertId, actionType, target, targetId, e);

            throw e;
        }

        return action;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void demoteMerchant(Long merchantId, BigDecimal demoteRate) {
        Merchant merchant = merchantMapper.selectById(merchantId);
        if (merchant == null) {
            throw new IllegalArgumentException("商家不存在");
        }

        MerchantWeight weight = merchantWeightMapper.selectOne(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<MerchantWeight>()
                .eq(MerchantWeight::getMerchantId, merchantId)
        );

        if (weight == null) {
            weight = new MerchantWeight();
            weight.setMerchantId(merchantId);
            weight.setWeightScore(BigDecimal.valueOf(100));
            weight.setSearchWeight(BigDecimal.valueOf(100));
            weight.setPenaltyScore(BigDecimal.ZERO);
            weight.setIsActive(true);
            weight.setStatus("NORMAL");
            weight.setCreatedAt(LocalDateTime.now());
        }

        BigDecimal currentPenalty = weight.getPenaltyScore() != null ? weight.getPenaltyScore() : BigDecimal.ZERO;
        BigDecimal newPenalty = currentPenalty.add(demoteRate);
        weight.setPenaltyScore(newPenalty);

        BigDecimal newSearchWeight = BigDecimal.valueOf(100).subtract(newPenalty);
        if (newSearchWeight.compareTo(BigDecimal.ZERO) < 0) {
            newSearchWeight = BigDecimal.ZERO;
        }
        weight.setSearchWeight(newSearchWeight);

        weight.setUpdatedAt(LocalDateTime.now());
        merchantWeightMapper.updateById(weight);

        log.info("降权商家：merchantId={}, demoteRate={}, newSearchWeight={}",
            merchantId, demoteRate, newSearchWeight);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void freezeMerchant(Long merchantId, String reason) {
        Merchant merchant = merchantMapper.selectById(merchantId);
        if (merchant == null) {
            throw new IllegalArgumentException("商家不存在");
        }

        merchant.setStatus("frozen");
        merchantMapper.updateById(merchant);

        MerchantWeight weight = merchantWeightMapper.selectOne(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<MerchantWeight>()
                .eq(MerchantWeight::getMerchantId, merchantId)
        );

        if (weight == null) {
            weight = new MerchantWeight();
            weight.setMerchantId(merchantId);
            weight.setWeightScore(BigDecimal.ZERO);
            weight.setSearchWeight(BigDecimal.ZERO);
            weight.setPenaltyScore(BigDecimal.valueOf(100));
            weight.setIsActive(false);
            weight.setStatus("FROZEN");
            weight.setPenaltyReason(reason);
            weight.setPenaltyStartTime(LocalDateTime.now());
            weight.setCreatedAt(LocalDateTime.now());
            merchantWeightMapper.insert(weight);
        } else {
            weight.setWeightScore(BigDecimal.ZERO);
            weight.setSearchWeight(BigDecimal.ZERO);
            weight.setPenaltyScore(BigDecimal.valueOf(100));
            weight.setIsActive(false);
            weight.setStatus("FROZEN");
            weight.setPenaltyReason(reason);
            weight.setPenaltyStartTime(LocalDateTime.now());
            weight.setUpdatedAt(LocalDateTime.now());
            merchantWeightMapper.updateById(weight);
        }

        log.info("冻结商家：merchantId={}, reason={}", merchantId, reason);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void removeProduct(Long productId) {
        Product product = productMapper.selectById(productId);
        if (product == null) {
            throw new IllegalArgumentException("商品不存在");
        }

        product.setStatus("deleted");
        productMapper.updateById(product);

        log.info("下架商品：productId={}, productName={}", productId, product.getName());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void confirmAction(Long actionId, String confirmedBy) {
        BiAlertAction action = biAlertActionMapper.selectById(actionId);
        if (action == null) {
            throw new IllegalArgumentException("处置记录不存在");
        }

        action.setConfirmerId(Long.valueOf(confirmedBy));
        action.setConfirmTime(LocalDateTime.now());
        action.setRemark("已确认");
        action.setUpdateTime(LocalDateTime.now());

        biAlertActionMapper.updateById(action);

        log.info("确认处置：actionId={}, confirmedBy={}", actionId, confirmedBy);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void undoAction(Long actionId, String reason) {
        BiAlertAction action = biAlertActionMapper.selectById(actionId);
        if (action == null) {
            throw new IllegalArgumentException("处置记录不存在");
        }

        action.setIsUndone(true);
        action.setUndoReason(reason);
        action.setUndoerId(0L);
        action.setUndoTime(LocalDateTime.now());
        action.setUpdateTime(LocalDateTime.now());

        biAlertActionMapper.updateById(action);

        if ("DEMOTE".equals(action.getActionType()) && action.getTargetId() != null) {
            restoreMerchantWeight(action.getTargetId());
        } else if ("FREEZE".equals(action.getActionType()) && action.getTargetId() != null) {
            unfreezeMerchant(action.getTargetId());
        }

        log.info("撤销处置：actionId={}, reason={}", actionId, reason);
    }

    private void executeDemoteAction(BiAlertAction action, Long merchantId) {
        BigDecimal demoteRate = BigDecimal.valueOf(10);
        demoteMerchant(merchantId, demoteRate);

        Map<String, Object> actionData = new HashMap<>();
        actionData.put("merchantId", merchantId);
        actionData.put("demoteRate", demoteRate);
        action.setActionParams(actionData.toString());
    }

    private void executeFreezeAction(BiAlertAction action, Long merchantId) {
        freezeMerchant(merchantId, "预警自动处置");

        Map<String, Object> actionData = new HashMap<>();
        actionData.put("merchantId", merchantId);
        actionData.put("reason", "预警自动处置");
        action.setActionParams(actionData.toString());
    }

    private void executeRemoveProductAction(BiAlertAction action, Long productId) {
        removeProduct(productId);

        Map<String, Object> actionData = new HashMap<>();
        actionData.put("productId", productId);
        action.setActionParams(actionData.toString());
    }

    private void restoreMerchantWeight(Long merchantId) {
        MerchantWeight weight = merchantWeightMapper.selectOne(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<MerchantWeight>()
                .eq(MerchantWeight::getMerchantId, merchantId)
        );

        if (weight != null) {
            weight.setPenaltyScore(BigDecimal.ZERO);
            weight.setSearchWeight(BigDecimal.valueOf(100));
            weight.setIsActive(true);
            weight.setStatus("NORMAL");
            weight.setPenaltyReason(null);
            weight.setPenaltyStartTime(null);
            weight.setPenaltyEndTime(null);
            weight.setUpdatedAt(LocalDateTime.now());
            merchantWeightMapper.updateById(weight);

            log.info("恢复商家权重：merchantId={}", merchantId);
        }
    }

    private void unfreezeMerchant(Long merchantId) {
        Merchant merchant = merchantMapper.selectById(merchantId);
        if (merchant != null) {
            merchant.setStatus("approved");
            merchantMapper.updateById(merchant);

            MerchantWeight weight = merchantWeightMapper.selectOne(
                new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<MerchantWeight>()
                    .eq(MerchantWeight::getMerchantId, merchantId)
            );

            if (weight != null) {
                weight.setIsActive(true);
                weight.setStatus("NORMAL");
                weight.setPenaltyEndTime(LocalDateTime.now());
                weight.setUpdatedAt(LocalDateTime.now());
                merchantWeightMapper.updateById(weight);
            }

            log.info("解冻商家：merchantId={}", merchantId);
        }
    }

    @Override
    public List<BiAlertAction> getAllActions() {
        return List.of();
    }

    @Override
    public BiAlertAction getActionById(Long id) {
        return null;
    }
}
