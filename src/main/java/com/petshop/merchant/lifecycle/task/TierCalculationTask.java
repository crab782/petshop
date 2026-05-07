package com.petshop.merchant.lifecycle.task;

import com.petshop.merchant.lifecycle.service.MerchantTierService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * 分层计算定时任务
 * 
 * 每日凌晨 3 点执行分层计算（在信用计算任务之后执行）
 * 
 * @author PetShop
 * @since 2026-05-07
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class TierCalculationTask {

    private final MerchantTierService merchantTierService;

    /**
     * 每日凌晨 3 点执行分层计算
     * cron 表达式：秒 分 时 日 月 周
     */
    @Scheduled(cron = "0 0 3 * * ?")
    public void executeTierCalculation() {
        log.info("===== 开始执行定时分层计算任务 =====");
        try {
            merchantTierService.autoAdjustTiers();
            log.info("===== 定时分层计算任务执行完成 =====");
        } catch (Exception e) {
            log.error("定时分层计算任务执行失败", e);
        }
    }
}
