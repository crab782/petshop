package com.petshop.schedule;

import com.petshop.service.bi.BiCollectionService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * BI 数据采集定时任务
 * 负责定时执行数据采集、聚合等任务
 */
@Slf4j
@Component
public class BiCollectionSchedule {

    private final BiCollectionService biCollectionService;

    public BiCollectionSchedule(BiCollectionService biCollectionService) {
        this.biCollectionService = biCollectionService;
    }

    /**
     * 每日数据采集任务
     * 每天凌晨 2 点执行，采集各业务域的基础数据
     */
    @Scheduled(cron = "0 0 2 * * ?")
    public void dailyCollectionTask() {
        log.info("========== 开始执行每日数据采集任务 ==========");
        
        try {
            long startTime = System.currentTimeMillis();
            
            log.info("执行用户数据采集...");
            biCollectionService.collectUserData();
            
            log.info("执行商家数据采集...");
            biCollectionService.collectMerchantData();
            
            log.info("执行商品数据采集...");
            biCollectionService.collectProductData();
            
            log.info("执行订单数据采集...");
            biCollectionService.collectOrderData();
            
            log.info("执行服务数据采集...");
            biCollectionService.collectServiceData();
            
            log.info("执行营销数据采集...");
            biCollectionService.collectMarketingData();
            
            long endTime = System.currentTimeMillis();
            log.info("========== 每日数据采集任务执行完成，总耗时：{}ms ==========", 
                     (endTime - startTime));
            
        } catch (Exception e) {
            log.error("每日数据采集任务执行失败", e);
        }
    }

    /**
     * 每周数据聚合任务
     * 每周日凌晨 3 点执行，对本周数据进行聚合和清洗
     */
    @Scheduled(cron = "0 0 3 * * 0")
    public void weeklyAggregationTask() {
        log.info("========== 开始执行每周数据聚合任务 ==========");
        
        try {
            long startTime = System.currentTimeMillis();
            
            log.info("执行数据去重...");
            biCollectionService.deduplicate("bi_data_warehouse");
            
            log.info("执行异常值处理...");
            biCollectionService.handleOutliers("bi_data_warehouse");
            
            log.info("执行缺失值填充...");
            biCollectionService.fillMissingValues("bi_data_warehouse");
            
            log.info("执行数据格式统一...");
            biCollectionService.unifyFormat("bi_data_warehouse");
            
            long endTime = System.currentTimeMillis();
            log.info("========== 每周数据聚合任务执行完成，总耗时：{}ms ==========", 
                     (endTime - startTime));
            
        } catch (Exception e) {
            log.error("每周数据聚合任务执行失败", e);
        }
    }

    /**
     * 每月数据聚合任务
     * 每月 1 号凌晨 4 点执行，对上月数据进行深度分析和汇总
     */
    @Scheduled(cron = "0 0 4 1 * ?")
    public void monthlyAggregationTask() {
        log.info("========== 开始执行每月数据聚合任务 ==========");
        
        try {
            long startTime = System.currentTimeMillis();
            
            log.info("执行月度数据去重...");
            biCollectionService.deduplicate("bi_monthly_summary");
            
            log.info("执行月度异常值处理...");
            biCollectionService.handleOutliers("bi_monthly_summary");
            
            log.info("执行月度缺失值填充...");
            biCollectionService.fillMissingValues("bi_monthly_summary");
            
            log.info("执行月度数据格式统一...");
            biCollectionService.unifyFormat("bi_monthly_summary");
            
            long endTime = System.currentTimeMillis();
            log.info("========== 每月数据聚合任务执行完成，总耗时：{}ms ==========", 
                     (endTime - startTime));
            
        } catch (Exception e) {
            log.error("每月数据聚合任务执行失败", e);
        }
    }

    /**
     * 每小时数据采集状态检查任务
     * 每小时执行一次，检查采集任务状态
     */
    @Scheduled(cron = "0 0 * * * ?")
    public void hourlyStatusCheckTask() {
        log.debug("执行每小时数据采集状态检查");
        
        try {
            // 这里可以添加检查采集任务状态的逻辑
            // 例如：检查是否有任务执行超时、是否需要重试等
            
        } catch (Exception e) {
            log.error("数据采集状态检查失败", e);
        }
    }
}
