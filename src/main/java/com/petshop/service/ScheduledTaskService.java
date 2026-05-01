package com.petshop.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.ScheduledTask;
import com.petshop.mapper.ScheduledTaskMapper;
import com.petshop.service.RiskAuditLogService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import jakarta.annotation.Resource;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Slf4j
@Service
public class ScheduledTaskService {

    @Autowired
    private RiskAuditLogService riskAuditLogService;

    @Resource
    private ScheduledTaskMapper scheduledTaskMapper;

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

    public Page<ScheduledTask> getTasks(String keyword, String type, String status, int page, int pageSize) {
        Page<ScheduledTask> pageParam = new Page<>(page, pageSize);
        LambdaQueryWrapper<ScheduledTask> wrapper = new LambdaQueryWrapper<>();
        
        if (StringUtils.hasText(keyword)) {
            wrapper.like(ScheduledTask::getName, keyword);
        }
        if (StringUtils.hasText(type)) {
            wrapper.eq(ScheduledTask::getType, type);
        }
        if (StringUtils.hasText(status)) {
            wrapper.eq(ScheduledTask::getStatus, status);
        }
        
        wrapper.orderByDesc(ScheduledTask::getCreatedAt);
        return scheduledTaskMapper.selectPage(pageParam, wrapper);
    }

    public ScheduledTask create(ScheduledTask task) {
        task.setCreatedAt(LocalDateTime.now());
        task.setUpdatedAt(LocalDateTime.now());
        scheduledTaskMapper.insert(task);
        return task;
    }

    public ScheduledTask findById(Integer id) {
        return scheduledTaskMapper.selectById(id);
    }

    public ScheduledTask update(Integer id, ScheduledTask task) {
        ScheduledTask existingTask = scheduledTaskMapper.selectById(id);
        if (existingTask == null) {
            throw new IllegalArgumentException("Task not found with id: " + id);
        }
        
        if (task.getName() != null) {
            existingTask.setName(task.getName());
        }
        if (task.getType() != null) {
            existingTask.setType(task.getType());
        }
        if (task.getCronExpression() != null) {
            existingTask.setCronExpression(task.getCronExpression());
        }
        if (task.getDescription() != null) {
            existingTask.setDescription(task.getDescription());
        }
        if (task.getStatus() != null) {
            existingTask.setStatus(task.getStatus());
        }
        
        existingTask.setUpdatedAt(LocalDateTime.now());
        scheduledTaskMapper.updateById(existingTask);
        return existingTask;
    }

    public void delete(Integer id) {
        scheduledTaskMapper.deleteById(id);
    }

    public Map<String, Object> executeTask(Integer id) {
        ScheduledTask task = scheduledTaskMapper.selectById(id);
        if (task == null) {
            throw new IllegalStateException("Task not found with id: " + id);
        }
        
        if (!"enabled".equals(task.getStatus())) {
            throw new IllegalStateException("Task is not enabled");
        }
        
        task.setLastExecuteTime(LocalDateTime.now());
        task.setUpdatedAt(LocalDateTime.now());
        scheduledTaskMapper.updateById(task);
        
        Map<String, Object> result = new HashMap<>();
        result.put("taskId", id);
        result.put("taskName", task.getName());
        result.put("executeTime", task.getLastExecuteTime());
        result.put("status", "executed");
        
        log.info("手动执行定时任务: {} (ID: {})", task.getName(), id);
        
        return result;
    }
}
