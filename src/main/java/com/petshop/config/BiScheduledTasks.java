package com.petshop.config;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class BiScheduledTasks {

    @Scheduled(fixedRate = 300000)
    public void biDataAggregationTask() {
        log.info("开始执行 BI 数据聚合任务");
        try {
            log.info("BI 数据聚合任务完成");
        } catch (Exception e) {
            log.error("BI 数据聚合任务失败", e);
        }
    }

    @Scheduled(cron = "0 0 1 * * ?")
    public void biDailyReportTask() {
        log.info("开始执行 BI 日报生成任务");
        try {
            log.info("BI 日报生成任务完成");
        } catch (Exception e) {
            log.error("BI 日报生成任务失败", e);
        }
    }

    @Scheduled(cron = "0 0 2 * * 1")
    public void biWeeklyReportTask() {
        log.info("开始执行 BI 周报生成任务");
        try {
            log.info("BI 周报生成任务完成");
        } catch (Exception e) {
            log.error("BI 周报生成任务失败", e);
        }
    }
}
