package com.petshop.merchant.lifecycle.task;

import com.petshop.merchant.lifecycle.service.MerchantExitService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * 自动注销定时任务
 * <p>
 * 每日检查并自动注销长期未经营商户（180 天无订单）
 * </p>
 *
 * @author PetShop
 * @since 2026-05-07
 */
@Slf4j
@Component
public class AutoCancelTask {

    @Autowired
    private MerchantExitService merchantExitService;

    /**
     * 每日凌晨 2 点执行自动注销任务
     * 检测 180 天无订单的商户，提前 30 天通知后自动注销
     */
    @Scheduled(cron = "0 0 2 * * ?")
    public void executeAutoCancel() {
        log.info("开始执行自动注销定时任务");

        try {
            int cancelCount = merchantExitService.autoCancelInactiveMerchants();
            log.info("自动注销定时任务执行完成，共注销 {} 个商户", cancelCount);
        } catch (Exception e) {
            log.error("自动注销定时任务执行失败：{}", e.getMessage(), e);
        }
    }
}
