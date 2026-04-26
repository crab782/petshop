package com.petshop.task;

import com.petshop.service.ProductExpiryService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import jakarta.annotation.Resource;

@Component
public class ProductExpiryTask {

    private static final Logger logger = LoggerFactory.getLogger(ProductExpiryTask.class);

    @Resource
    private ProductExpiryService productExpiryService;

    @Scheduled(cron = "0 0 2 * * ?")
    public void checkNearExpiryProducts() {
        logger.info("开始执行商品效期检查定时任务");
        try {
            productExpiryService.batchUpdateNearExpiryStatus();
            logger.info("商品效期检查完成");
        } catch (Exception e) {
            logger.error("商品效期检查失败", e);
        }
    }

    @Scheduled(cron = "0 0 9 * * ?")
    public void sendExpiryReminder() {
        logger.info("开始执行临期商品提醒定时任务");
        try {
            var nearExpiryProducts = productExpiryService.getAllNearExpiryProducts();
            if (!nearExpiryProducts.isEmpty()) {
                logger.info("发现{}个临期商品，发送提醒", nearExpiryProducts.size());
            }
        } catch (Exception e) {
            logger.error("临期商品提醒失败", e);
        }
    }
}
