package com.petshop.task;

import com.petshop.service.AdoptionAuditService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import jakarta.annotation.Resource;

@Component
public class AdoptionFollowUpTask {

    private static final Logger logger = LoggerFactory.getLogger(AdoptionFollowUpTask.class);

    @Resource
    private AdoptionAuditService adoptionAuditService;

    @Scheduled(cron = "0 0 10 * * ?")
    public void processFollowUpReminders() {
        logger.info("开始执行领养回访提醒定时任务");
        try {
            int count = adoptionAuditService.processFollowUpReminders();
            if (count > 0) {
                logger.info("发送了{}个领养回访提醒", count);
            }
        } catch (Exception e) {
            logger.error("领养回访提醒失败", e);
        }
    }
}
