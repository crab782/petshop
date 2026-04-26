package com.petshop.config;

import com.petshop.orderhub.service.EscrowAccountService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class EscrowScheduledTasks {

    private final EscrowAccountService escrowAccountService;

    /**
     * 每天凌晨 2 点执行自动确认收货任务
     * 处理超过 7 天未确认的商品订单
     */
    @Scheduled(cron = "0 0 2 * * ?")
    public void autoConfirmReceiptTask() {
        log.info("开始执行自动确认收货任务");
        int count = escrowAccountService.autoConfirmReceipt();
        log.info("自动确认收货任务完成，处理订单数：{}", count);
    }

    /**
     * 每天凌晨 3 点执行自动释放资金任务
     * 处理超过 3 天未释放资金的服务订单
     */
    @Scheduled(cron = "0 0 3 * * ?")
    public void autoReleaseFundsTask() {
        log.info("开始执行自动释放资金任务");
        int count = escrowAccountService.autoReleaseFunds();
        log.info("自动释放资金任务完成，处理订单数：{}", count);
    }
}
