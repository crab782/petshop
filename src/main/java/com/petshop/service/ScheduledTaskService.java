package com.petshop.service;

import com.petshop.service.RiskAuditLogService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Slf4j
@Service
public class ScheduledTaskService {

    @Autowired
    private RiskAuditLogService riskAuditLogService;

    @Scheduled(cron = "0 0 2 * * ?")
    public void cleanExpiredAuditLogs() {
        try {
            log.info("开始执行定时清理过期风控审计日志任务");
            
            LocalDateTime expiryDate = LocalDateTime.now().minusYears(2);
            
            int deletedCount = riskAuditLogService.deleteExpiredLogs(expiryDate);
            
            log.info("定时清理过期风控审计日志任务执行完成，清理 {} 条记录", deletedCount);
        } catch (Exception e) {
            log.error("定时清理过期风控审计日志任务执行失败：{}", e.getMessage(), e);
        }
    }
}
