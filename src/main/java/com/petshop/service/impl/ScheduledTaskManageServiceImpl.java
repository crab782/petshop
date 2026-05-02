package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.ScheduledTask;
import com.petshop.mapper.ScheduledTaskMapper;
import com.petshop.service.ScheduledTaskManageService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 定时任务管理服务实现类
 */
@Slf4j
@Service
public class ScheduledTaskManageServiceImpl implements ScheduledTaskManageService {

    @Autowired
    private ScheduledTaskMapper scheduledTaskMapper;

    @Override
    public org.springframework.data.domain.Page<ScheduledTask> getTasks(String keyword, String type, String status, int page, int pageSize) {
        log.info("查询定时任务列表，keyword: {}, type: {}, status: {}", keyword, type, status);
        
        LambdaQueryWrapper<ScheduledTask> wrapper = new LambdaQueryWrapper<>();
        
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.like(ScheduledTask::getName, keyword);
        }
        if (type != null && !type.isEmpty()) {
            wrapper.eq(ScheduledTask::getType, type);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(ScheduledTask::getStatus, status);
        }
        
        wrapper.orderByDesc(ScheduledTask::getCreatedAt);
        
        Page<ScheduledTask> mybatisPage = new Page<>(page + 1, pageSize);
        Page<ScheduledTask> result = scheduledTaskMapper.selectPage(mybatisPage, wrapper);
        
        List<ScheduledTask> content = result.getRecords();
        long total = result.getTotal();
        
        return new PageImpl<>(content, PageRequest.of(page, pageSize), total);
    }

    @Override
    public ScheduledTask findById(Integer id) {
        log.info("查询定时任务，id: {}", id);
        return scheduledTaskMapper.selectById(id);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ScheduledTask create(ScheduledTask task) {
        log.info("创建定时任务，name: {}", task.getName());
        
        task.setCreatedAt(LocalDateTime.now());
        task.setUpdatedAt(LocalDateTime.now());
        
        if (task.getStatus() == null) {
            task.setStatus("enabled");
        }
        
        scheduledTaskMapper.insert(task);
        return task;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ScheduledTask update(Integer id, ScheduledTask task) {
        log.info("更新定时任务，id: {}", id);
        
        ScheduledTask existingTask = findById(id);
        if (existingTask == null) {
            throw new IllegalArgumentException("任务不存在");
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

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void delete(Integer id) {
        log.info("删除定时任务，id: {}", id);
        scheduledTaskMapper.deleteById(id);
    }

    @Override
    public Map<String, Object> executeTask(Integer id) {
        log.info("执行定时任务，id: {}", id);
        
        ScheduledTask task = findById(id);
        if (task == null) {
            throw new IllegalArgumentException("任务不存在");
        }
        
        Map<String, Object> result = new HashMap<>();
        result.put("taskId", id);
        result.put("taskName", task.getName());
        result.put("taskType", task.getType());
        result.put("executeTime", LocalDateTime.now());
        result.put("status", "success");
        
        task.setLastExecuteTime(LocalDateTime.now());
        scheduledTaskMapper.updateById(task);
        
        return result;
    }
}
