package com.petshop.service.bi.impl;

import com.petshop.service.bi.BiAlertActionService;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.bi.BiAlertAction;
import com.petshop.mapper.bi.BiAlertActionMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class BiAlertActionServiceImpl extends ServiceImpl<BiAlertActionMapper, BiAlertAction> implements BiAlertActionService {

    @Override
    public BiAlertAction executeAction(Long alertId, String actionType, String target, Long targetId) {
        log.info("执行告警动作：alertId={}, actionType={}, target={}, targetId={}", alertId, actionType, target, targetId);
        return new BiAlertAction();
    }

    @Override
    public void demoteMerchant(Long merchantId, BigDecimal demoteRate) {
        log.info("降权商家：merchantId={}, demoteRate={}", merchantId, demoteRate);
    }

    @Override
    public void freezeMerchant(Long merchantId, String reason) {
        log.info("冻结商家：merchantId={}, reason={}", merchantId, reason);
    }

    @Override
    public void removeProduct(Long productId) {
        log.info("删除商品：productId={}", productId);
    }

    @Override
    public void confirmAction(Long actionId, String confirmedBy) {
        log.info("确认动作：actionId={}, confirmedBy={}", actionId, confirmedBy);
    }

    @Override
    public void undoAction(Long actionId, String reason) {
        log.info("撤销动作：actionId={}, reason={}", actionId, reason);
    }

    @Override
    public List<BiAlertAction> getAllActions() {
        log.info("获取所有动作");
        return list();
    }

    @Override
    public BiAlertAction getActionById(Long id) {
        log.info("获取动作详情：id={}", id);
        return getById(id);
    }
}
