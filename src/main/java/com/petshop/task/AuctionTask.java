package com.petshop.task;

import com.petshop.service.AuctionService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import jakarta.annotation.Resource;

@Component
public class AuctionTask {

    private static final Logger logger = LoggerFactory.getLogger(AuctionTask.class);

    @Resource
    private AuctionService auctionService;

    @Scheduled(cron = "0 */5 * * * ?")
    public void checkEndingAuctions() {
        logger.info("开始检查即将结束的拍卖");
        try {
            var endingSoon = auctionService.getEndingSoonAuctions(30);
            if (!endingSoon.isEmpty()) {
                logger.info("发现{}个即将结束的拍卖", endingSoon.size());
            }
        } catch (Exception e) {
            logger.error("检查即将结束的拍卖失败", e);
        }
    }

    @Scheduled(cron = "0 0 * * * ?")
    public void endExpiredAuctions() {
        logger.info("开始处理过期的拍卖");
        try {
            int count = auctionService.processExpiredAuctions();
            if (count > 0) {
                logger.info("处理了{}个过期未支付的拍卖订单", count);
            }
        } catch (Exception e) {
            logger.error("处理过期拍卖失败", e);
        }
    }
}
