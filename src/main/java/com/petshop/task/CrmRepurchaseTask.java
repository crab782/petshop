package com.petshop.task;

import com.petshop.service.CrmRepurchaseService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import jakarta.annotation.Resource;
import java.util.List;
import java.util.Map;

@Component
public class CrmRepurchaseTask {

    private static final Logger logger = LoggerFactory.getLogger(CrmRepurchaseTask.class);

    @Resource
    private CrmRepurchaseService crmRepurchaseService;

    @Scheduled(cron = "${crm.task.repurchase.reminder:0 0 11 * * ?}")
    public void generateRepurchaseReminders() {
        logger.info("开始执行复购提醒定时任务");
        try {
            crmRepurchaseService.sendRepurchaseReminders();
            logger.info("复购提醒生成完成");
        } catch (Exception e) {
            logger.error("复购提醒生成失败", e);
        }
    }

    @Scheduled(cron = "${crm.task.repurchase.churn-check:0 0 8 ? * MON}")
    public void checkChurnedCustomers() {
        logger.info("开始执行流失客户检查定时任务");
        try {
            List<Map<String, Object>> churnedCustomers = crmRepurchaseService.getRepurchaseReminders();
            if (!churnedCustomers.isEmpty()) {
                logger.info("发现{}个潜在流失客户", churnedCustomers.size());
            } else {
                logger.info("没有发现流失客户");
            }
            logger.info("流失客户检查完成");
        } catch (Exception e) {
            logger.error("流失客户检查失败", e);
        }
    }
}
