package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.OaTaskDTO;
import com.petshop.dto.OaTaskRequest;
import com.petshop.entity.OaTask;
import com.petshop.entity.OaTaskLog;
import com.petshop.entity.OaReminder;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.OaTaskMapper;
import com.petshop.mapper.OaTaskLogMapper;
import com.petshop.mapper.OaReminderMapper;
import com.petshop.service.OaTaskService;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class OaTaskServiceImpl extends ServiceImpl<OaTaskMapper, OaTask> implements OaTaskService {

    private final OaTaskLogMapper taskLogMapper;
    private final OaReminderMapper reminderMapper;

    public OaTaskServiceImpl(OaTaskLogMapper taskLogMapper,
                              OaReminderMapper reminderMapper) {
        this.taskLogMapper = taskLogMapper;
        this.reminderMapper = reminderMapper;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Long createTask(OaTaskRequest request, Long merchantId, Long userId) {
        OaTask task = new OaTask();
        BeanUtils.copyProperties(request, task);
        task.setMerchantId(merchantId);
        task.setCreatorId(userId);
        task.setStatus("pending");
        task.setProgress(0);
        
        save(task);
        
        OaTaskLog log = new OaTaskLog();
        log.setTaskId(task.getId());
        log.setLogType("create");
        log.setOperatorId(userId);
        log.setContent("创建任务");
        taskLogMapper.insert(log);
        
        if (request.getAssigneeId() != null) {
            OaReminder reminder = new OaReminder();
            reminder.setUserId(request.getAssigneeId());
            reminder.setReminderType("task");
            reminder.setTitle("新任务通知");
            reminder.setContent("您有一个新任务：" + task.getTitle());
            reminder.setRelatedId(task.getId());
            reminder.setIsRead(false);
            reminderMapper.insert(reminder);
        }
        
        return task.getId();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean assignTask(Long taskId, Long assigneeId, Long userId) {
        OaTask task = getById(taskId);
        if (task == null) {
            throw new BusinessException("任务不存在");
        }
        
        task.setAssigneeId(assigneeId);
        updateById(task);
        
        OaTaskLog log = new OaTaskLog();
        log.setTaskId(taskId);
        log.setLogType("assign");
        log.setOperatorId(userId);
        log.setContent("分配任务给用户：" + assigneeId);
        taskLogMapper.insert(log);
        
        OaReminder reminder = new OaReminder();
        reminder.setUserId(assigneeId);
        reminder.setReminderType("task");
        reminder.setTitle("任务分配通知");
        reminder.setContent("您被分配了一个新任务：" + task.getTitle());
        reminder.setRelatedId(taskId);
        reminder.setIsRead(false);
        reminderMapper.insert(reminder);
        
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean updateProgress(Long taskId, Integer progress, String description, Long userId) {
        OaTask task = getById(taskId);
        if (task == null) {
            throw new BusinessException("任务不存在");
        }
        if ("completed".equals(task.getStatus()) || "cancelled".equals(task.getStatus())) {
            throw new BusinessException("已完成或已取消的任务不能更新进度");
        }
        
        task.setProgress(progress);
        if (progress >= 100) {
            task.setStatus("completed");
            task.setEndTime(LocalDateTime.now());
        }
        updateById(task);
        
        OaTaskLog log = new OaTaskLog();
        log.setTaskId(taskId);
        log.setLogType("progress");
        log.setOperatorId(userId);
        log.setContent("更新进度：" + progress + "% - " + (description != null ? description : ""));
        taskLogMapper.insert(log);
        
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean completeTask(Long taskId, Long userId) {
        OaTask task = getById(taskId);
        if (task == null) {
            throw new BusinessException("任务不存在");
        }
        
        task.setStatus("completed");
        task.setProgress(100);
        task.setEndTime(LocalDateTime.now());
        updateById(task);
        
        OaTaskLog log = new OaTaskLog();
        log.setTaskId(taskId);
        log.setLogType("complete");
        log.setOperatorId(userId);
        log.setContent("完成任务");
        taskLogMapper.insert(log);
        
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean cancelTask(Long taskId, String reason, Long userId) {
        OaTask task = getById(taskId);
        if (task == null) {
            throw new BusinessException("任务不存在");
        }
        if ("completed".equals(task.getStatus())) {
            throw new BusinessException("已完成的任务不能取消");
        }
        
        task.setStatus("cancelled");
        task.setEndTime(LocalDateTime.now());
        updateById(task);
        
        OaTaskLog log = new OaTaskLog();
        log.setTaskId(taskId);
        log.setLogType("cancel");
        log.setOperatorId(userId);
        log.setContent("取消任务：" + (reason != null ? reason : ""));
        taskLogMapper.insert(log);
        
        return true;
    }

    @Override
    public List<OaTaskDTO> getMyTasks(Long merchantId, Long userId, String status) {
        List<OaTask> tasks = baseMapper.findByUser(merchantId, userId);
        List<OaTaskDTO> result = new ArrayList<>();
        
        for (OaTask task : tasks) {
            if (status == null || status.isEmpty() || status.equals(task.getStatus())) {
                OaTaskDTO dto = new OaTaskDTO();
                BeanUtils.copyProperties(task, dto);
                
                List<OaTaskLog> logs = taskLogMapper.findByTaskId(task.getId());
                List<com.petshop.dto.OaTaskLogDTO> logDTOs = new ArrayList<>();
                for (OaTaskLog log : logs) {
                    com.petshop.dto.OaTaskLogDTO logDTO = new com.petshop.dto.OaTaskLogDTO();
                    BeanUtils.copyProperties(log, logDTO);
                    logDTOs.add(logDTO);
                }
                dto.setLogs(logDTOs);
                
                result.add(dto);
            }
        }
        
        return result;
    }

    @Override
    public List<OaTaskDTO> getOverdueTasks(Long merchantId, Long userId) {
        List<OaTask> tasks = baseMapper.findOverdueTasks(merchantId, userId, LocalDateTime.now());
        List<OaTaskDTO> result = new ArrayList<>();
        
        for (OaTask task : tasks) {
            OaTaskDTO dto = new OaTaskDTO();
            BeanUtils.copyProperties(task, dto);
            result.add(dto);
        }
        
        return result;
    }

    @Override
    public OaTaskDTO getTaskDetail(Long taskId, Long userId) {
        OaTask task = getById(taskId);
        if (task == null) {
            throw new BusinessException("任务不存在");
        }
        
        OaTaskDTO dto = new OaTaskDTO();
        BeanUtils.copyProperties(task, dto);
        
        List<OaTaskLog> logs = taskLogMapper.findByTaskId(taskId);
        List<com.petshop.dto.OaTaskLogDTO> logDTOs = new ArrayList<>();
        for (OaTaskLog log : logs) {
            com.petshop.dto.OaTaskLogDTO logDTO = new com.petshop.dto.OaTaskLogDTO();
            BeanUtils.copyProperties(log, logDTO);
            logDTOs.add(logDTO);
        }
        dto.setLogs(logDTOs);
        
        return dto;
    }

    @Override
    public int getTaskStats(Long merchantId, Long userId) {
        return baseMapper.countMyTasks(merchantId, userId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void generateReminders() {
        List<OaTask> activeTasks = list(new LambdaQueryWrapper<OaTask>()
            .in(OaTask::getStatus, "pending", "in_progress"));
        
        for (OaTask task : activeTasks) {
            if (task.getDueDate() != null) {
                LocalDateTime now = LocalDateTime.now();
                LocalDateTime dueDate = task.getDueDate();
                
                if (dueDate.isAfter(now) && dueDate.minusDays(1).isBefore(now)) {
                    Long assigneeId = task.getAssigneeId() != null ? task.getAssigneeId() : task.getCreatorId();
                    
                    OaReminder reminder = new OaReminder();
                    reminder.setUserId(assigneeId);
                    reminder.setReminderType("task");
                    reminder.setTitle("任务即将到期提醒");
                    reminder.setContent("任务 \"" + task.getTitle() + "\" 即将到期，请及时完成");
                    reminder.setRelatedId(task.getId());
                    reminder.setIsRead(false);
                    reminderMapper.insert(reminder);
                }
            }
        }
    }
}
