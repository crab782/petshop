package com.petshop.task;

import com.petshop.service.CrmMarketingService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import jakarta.annotation.Resource;

@Component
public class CrmMarketingTask {

    private static final Logger logger = LoggerFactory.getLogger(CrmMarketingTask.class);

    @Resource
    private CrmMarketingService crmMarketingService;

    @Scheduled(cron = "${crm.task.coupon.expiring-check:0 0 10 * * ?}")
    public void checkExpiringCoupons() {
        logger.info("开始执行优惠券到期检查定时任务");
        try {
            crmMarketingService.autoExpireCoupons();
            logger.info("优惠券到期检查完成");
        } catch (Exception e) {
            logger.error("优惠券到期检查失败", e);
        }
    }

    @Scheduled(cron = "${crm.task.campaign.auto-start:0 0 * * * ?}")
    public void autoStartCampaigns() {
        logger.info("开始执行自动开始营销活动定时任务");
        try {
            crmMarketingService.autoStartCampaigns();
            logger.info("自动开始营销活动完成");
        } catch (Exception e) {
            logger.error("自动开始营销活动失败", e);
        }
    }

    @Scheduled(cron = "${crm.task.campaign.auto-end:0 0 * * * ?}")
    public void autoEndCampaigns() {
        logger.info("开始执行自动结束营销活动定时任务");
        try {
            crmMarketingService.autoEndCampaigns();
            logger.info("自动结束营销活动完成");
        } catch (Exception e) {
            logger.error("自动结束营销活动失败", e);
        }
    }
}
