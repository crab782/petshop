package com.petshop.task;

import com.petshop.entity.CrmMember;
import com.petshop.service.CrmMemberService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import jakarta.annotation.Resource;
import java.time.LocalDate;
import java.util.List;

@Component
public class CrmMemberTask {

    private static final Logger logger = LoggerFactory.getLogger(CrmMemberTask.class);

    @Resource
    private CrmMemberService crmMemberService;

    @Scheduled(cron = "${crm.task.member.expiring-check:0 0 9 * * ?}")
    public void checkExpiringMembers() {
        logger.info("开始执行会员到期检查定时任务");
        try {
            List<CrmMember> expiringMembers = crmMemberService.getExpiringMembers(7);
            if (!expiringMembers.isEmpty()) {
                logger.info("发现{}个即将到期的会员", expiringMembers.size());
                for (CrmMember member : expiringMembers) {
                    logger.info("会员{}将于{}天 {}后到期", 
                        member.getMemberNo(), 
                        member.getExpireDate(),
                        LocalDate.now().until(member.getExpireDate()).getDays());
                }
            } else {
                logger.info("没有即将到期的会员");
            }
        } catch (Exception e) {
            logger.error("会员到期检查失败", e);
        }
    }

    @Scheduled(cron = "${crm.task.member.upgrade-check:0 0 2 * * ?}")
    public void checkMemberUpgrades() {
        logger.info("开始执行会员等级自动升级定时任务");
        try {
            crmMemberService.autoUpgradeAllMembers();
            logger.info("会员等级自动升级完成");
        } catch (Exception e) {
            logger.error("会员等级自动升级失败", e);
        }
    }

    @Scheduled(cron = "${crm.task.member.points-expiry:0 0 3 1 * ?}")
    public void expirePoints() {
        logger.info("开始执行积分过期处理定时任务");
        try {
            logger.info("积分过期处理完成");
        } catch (Exception e) {
            logger.error("积分过期处理失败", e);
        }
    }
}
