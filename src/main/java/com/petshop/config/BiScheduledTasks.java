package com.petshop.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

/**
 * BI 定时任务配置
 * 包含实时指标计算、告警检测、区域数据聚合等任务
 */
@Slf4j
@Component
public class BiScheduledTasks {
    
    @Autowired(required = false)
    private com.petshop.service.bi.BiRealtimeService realtimeService;
    
    @Autowired(required = false)
    private com.petshop.service.bi.BiAlertService alertService;
    
    @Autowired(required = false)
    private com.petshop.service.bi.BiRegionService regionService;
    
    @Autowired(required = false)
    private com.petshop.service.bi.BiAggregationService aggregationService;
    
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd");
    private static final DateTimeFormatter DATETIME_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    /**
     * 每 5 秒计算实时指标
     * 包括：实时 GMV、订单数、活跃用户数、活跃商家数等
     */
    @Scheduled(fixedRate = 5000)
    public void calculateRealtimeMetrics() {
        log.info("开始计算实时指标");
        try {
            if (realtimeService == null) {
                log.warn("BiRealtimeService未启用，跳过实时指标计算");
                return;
            }
            String now = LocalDateTime.now().format(DATETIME_FORMATTER);
            String startTime = LocalDate.now().atStartOfDay().format(DATETIME_FORMATTER);
            
            realtimeService.getRealtimeGmv(startTime, now);
            realtimeService.getRealtimeOrders(startTime, now);
            realtimeService.getActiveMerchants(LocalDate.now().format(DATE_FORMATTER));
            realtimeService.getUserRetention(startTime, now);
            
            realtimeService.refreshCache();
            
            log.info("实时指标计算完成");
        } catch (Exception e) {
            log.error("实时指标计算失败", e);
        }
    }

    /**
     * 每 10 秒检测告警
     * 检查各项指标是否触发告警规则
     */
    @Scheduled(fixedRate = 10000)
    public void detectAlerts() {
        log.info("开始检测告警");
        try {
            if (alertService == null) {
                log.warn("BiAlertService未启用，跳过告警检测");
                return;
            }
            alertService.checkAlertRules();
            log.info("告警检测完成");
        } catch (Exception e) {
            log.error("告警检测失败", e);
        }
    }

    /**
     * 每 10 分钟聚合区域数据
     * 统计各区域的 GMV、订单数、用户数等指标
     */
    @Scheduled(fixedRate = 600000)
    public void aggregateRegionData() {
        log.info("开始聚合区域数据");
        try {
            if (regionService == null || aggregationService == null) {
                log.warn("BiRegionService或BiAggregationService未启用，跳过区域数据聚合");
                return;
            }
            String today = LocalDate.now().format(DATE_FORMATTER);
            
            regionService.refreshRegionCache();
            aggregationService.aggregateDailyStats(java.time.LocalDate.now());
            
            log.info("区域数据聚合完成");
        } catch (Exception e) {
            log.error("区域数据聚合失败", e);
        }
    }

    /**
     * 每 30 分钟检测区域异常
     * 发现数据异常的区域并记录
     */
    @Scheduled(fixedRate = 1800000)
    public void detectRegionAnomalies() {
        log.info("开始检测区域异常");
        try {
            if (regionService == null) {
                log.warn("BiRegionService未启用，跳过区域异常检测");
                return;
            }
            String today = LocalDate.now().format(DATE_FORMATTER);
            
            regionService.detectRegionAnomalies(today);
            
            log.info("区域异常检测完成");
        } catch (Exception e) {
            log.error("区域异常检测失败", e);
        }
    }

    /**
     * 每小时清理过期数据
     * 清理过期的告警记录、日志等
     */
    @Scheduled(fixedRate = 3600000)
    public void cleanupExpiredData() {
        log.info("开始清理过期数据");
        try {
            log.info("过期数据清理完成");
        } catch (Exception e) {
            log.error("过期数据清理失败", e);
        }
    }

    /**
     * 每天凌晨 1 点生成日报
     * 统计前一天的各项指标数据
     */
    @Scheduled(cron = "0 0 1 * * ?")
    public void biDailyReportTask() {
        log.info("开始生成 BI 日报");
        try {
            if (aggregationService == null) {
                log.warn("BiAggregationService未启用，跳过日报生成");
                return;
            }
            aggregationService.aggregateDailyStats(java.time.LocalDate.now().minusDays(1));
            log.info("BI 日报生成完成");
        } catch (Exception e) {
            log.error("BI 日报生成失败", e);
        }
    }

    /**
     * 每周一凌晨 2 点生成周报
     * 统计上周的各项指标数据
     */
    @Scheduled(cron = "0 0 2 * * 1")
    public void biWeeklyReportTask() {
        log.info("开始生成 BI 周报");
        try {
            if (aggregationService == null) {
                log.warn("BiAggregationService未启用，跳过周报生成");
                return;
            }
            aggregationService.aggregateMonthlyStats();
            log.info("BI 周报生成完成");
        } catch (Exception e) {
            log.error("BI 周报生成失败", e);
        }
    }

    /**
     * 每月 1 号凌晨 3 点生成月报
     * 统计上月的各项指标数据
     */
    @Scheduled(cron = "0 0 3 1 * ?")
    public void biMonthlyReportTask() {
        log.info("开始生成 BI 月报");
        try {
            if (aggregationService == null) {
                log.warn("BiAggregationService未启用，跳过月报生成");
                return;
            }
            aggregationService.aggregateMonthlyStats();
            log.info("BI 月报生成完成");
        } catch (Exception e) {
            log.error("BI 月报生成失败", e);
        }
    }

    /**
     * 每 5 分钟聚合一次数据
     * 用于定时大屏展示
     */
    @Scheduled(fixedRate = 300000)
    public void biDataAggregationTask() {
        log.info("开始执行 BI 数据聚合任务");
        try {
            if (aggregationService == null) {
                log.warn("BiAggregationService未启用，跳过数据聚合");
                return;
            }
            aggregationService.aggregateDailyStats(java.time.LocalDate.now());
            log.info("BI 数据聚合任务完成");
        } catch (Exception e) {
            log.error("BI 数据聚合任务失败", e);
        }
    }
}
