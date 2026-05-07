package com.petshop.merchant.lifecycle.task;

import com.petshop.merchant.lifecycle.service.MerchantCreditService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * 信用分数计算定时任务
 * 
 * 每日凌晨 2 点执行批量计算所有商户信用分数。
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class CreditCalculationTask {

    private final MerchantCreditService merchantCreditService;

    /**
     * 每日凌晨 2 点执行信用分数计算
     * cron 表达式：秒 分 时 日 月 周
     */
    @Scheduled(cron = "0 0 2 * * ?")
    public void executeCreditCalculation() {
        log.info("===== 开始执行定时信用分数计算任务 =====");
        try {
            merchantCreditService.calculateAllCredits();
            log.info("===== 定时信用分数计算任务执行完成 =====");
        } catch (Exception e) {
            log.error("定时信用分数计算任务执行失败", e);
        }
    }
}
