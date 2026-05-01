package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.OaTaskDTO;
import com.petshop.dto.OaTaskLogDTO;
import com.petshop.dto.OaTaskRequest;
import com.petshop.entity.OaReminder;
import com.petshop.entity.OaTask;
import com.petshop.entity.OaTaskLog;
import com.petshop.enums.ReminderType;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.OaReminderMapper;
import com.petshop.mapper.OaTaskLogMapper;
import com.petshop.mapper.OaTaskMapper;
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
        task.setMerchantId(merchantId.intValue());
        task.setCreatorId(userId.intValue());
        task.setStatus("pending");
        task.setProgress(0);
        
        save(task);
        
        OaTaskLog log = OaTaskLog.builder()
                .taskId(task.getId())
                .operatorId(userId.intValue())
                .operatorName("")
                .action("CREATE")
                .content("创建任务")
                .previousStatus(null)
                .newStatus("pending")
                .remark("")
                .ipAddress("")
                .createdAt(LocalDateTime.now())
                .build();
        taskLogMapper.insert(log);
        
        if (request.getAssigneeId() != null) {
            task.setOwnerId(request.getAssigneeId().intValue());
            updateById(task);
            
            OaReminder reminder = OaReminder.builder()
                    .receiverId(request.getAssigneeId())
                    .reminderType("TASK")
                    .relatedType("TASK")
                    .relatedId(task.getId().longValue())
                    .title("新任务通知")
                    .content("您有一个新任务：" + task.getTitle())
                    .senderId(userId)
                    .isRead(false)
                    .remindAt(LocalDateTime.now())
                    .createdAt(LocalDateTime.now())
                    .build();
            reminderMapper.insert(reminder);
        }
        
        return task.getId().longValue();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean assignTask(Long taskId, Long assigneeId, Long userId) {
        OaTask task = getById(taskId.intValue());
        if (task == null) {
            throw new BusinessException("任务不存在");
        }
        
        task.setAssigneeId(assigneeId);
        updateById(task);
        
        OaTaskLog log = new OaTaskLog();
        log.setTaskId(taskId.intValue());
        log.setLogType("assign");
        log.setOperatorId(userId.intValue());
        log.setContent("分配任务给用户：" + assigneeId);
        log.setAction("ASSIGN");
        log.setCreatedAt(LocalDateTime.now());
        taskLogMapper.insert(log);
        
        OaReminder reminder = new OaReminder();
        reminder.setUserId(assigneeId);
        reminder.setReminderType("task");
        reminder.setTitle("任务分配通知");
        reminder.setContent("您被分配了一个新任务：" + task.getTitle());
        reminder.setRelatedId(taskId);
        reminder.setIsRead(false);
        reminder.setCreatedAt(LocalDateTime.now());
        reminderMapper.insert(reminder);
        
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean updateProgress(Long taskId, Integer progress, String description, Long userId) {
        OaTask task = getById(taskId.intValue());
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
        log.setTaskId(taskId.intValue());
        log.setLogType("progress");
        log.setOperatorId(userId.intValue());
        log.setContent("更新进度：" + progress + "% - " + (description != null ? description : ""));
        log.setAction("UPDATE");
        log.setCreatedAt(LocalDateTime.now());
        taskLogMapper.insert(log);
        
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean completeTask(Long taskId, Long userId) {
        OaTask task = getById(taskId.intValue());
        if (task == null) {
            throw new BusinessException("任务不存在");
        }
        
        task.setStatus("completed");
        task.setProgress(100);
        task.setEndTime(LocalDateTime.now());
        updateById(task);
        
        OaTaskLog log = new OaTaskLog();
        log.setTaskId(taskId.intValue());
        log.setLogType("complete");
        log.setOperatorId(userId.intValue());
        log.setContent("完成任务");
        log.setAction("COMPLETE");
        log.setCreatedAt(LocalDateTime.now());
        taskLogMapper.insert(log);
        
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean cancelTask(Long taskId, String reason, Long userId) {
        OaTask task = getById(taskId.intValue());
        if (task == null) {
            throw new BusinessException("任务不存在");
        }
        if ("completed".equals(task.getStatus())) {
            throw new BusinessException("已完成的任务不能取消");
        }
        
        String previousStatus = task.getStatus();
        task.setStatus("cancelled");
        task.setActualEndTime(LocalDateTime.now());
        updateById(task);
        
        OaTaskLog log = OaTaskLog.builder()
                .taskId(taskId.intValue())
                .operatorId(userId.intValue())
                .operatorName("")
                .action("CANCEL")
                .content("取消任务：" + (reason != null ? reason : ""))
                .previousStatus(previousStatus)
                .newStatus("cancelled")
                .remark(reason)
                .ipAddress("")
                .createdAt(LocalDateTime.now())
                .build();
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
                dto.setId(task.getId());
                dto.setMerchantId(task.getMerchantId());
                dto.setTitle(task.getTitle());
                dto.setDescription(task.getDescription());
                dto.setType(task.getType());
                dto.setPriority(task.getPriority() != null ? task.getPriority().name() : null);
                dto.setStatus(task.getStatus() != null ? task.getStatus() : null);
                dto.setCreatorId(task.getCreatorId());
                dto.setCreatorName(task.getCreatorName());
                dto.setOwnerId(task.getOwnerId());
                dto.setOwnerName(task.getOwnerName());
                dto.setParticipantIds(task.getParticipantIds());
                dto.setParticipantNames(task.getParticipantNames());
                dto.setPlannedStartTime(task.getPlannedStartTime());
                dto.setPlannedEndTime(task.getPlannedEndTime());
                dto.setActualStartTime(task.getActualStartTime());
                dto.setActualEndTime(task.getActualEndTime());
                dto.setAttachmentUrl(task.getAttachmentUrl());
                dto.setProgress(task.getProgress());
                dto.setRemark(task.getRemark());
                dto.setCreatedAt(task.getCreatedAt());
                dto.setUpdatedAt(task.getUpdatedAt());
                
                List<OaTaskLog> logs = taskLogMapper.findByTaskId(task.getId().longValue());
                List<OaTaskLogDTO> logDTOs = new ArrayList<>();
                for (OaTaskLog log : logs) {
                    OaTaskLogDTO logDTO = new OaTaskLogDTO();
                    logDTO.setId(log.getId());
                    logDTO.setTaskId(log.getTaskId());
                    logDTO.setOperatorId(log.getOperatorId());
                    logDTO.setOperatorName(log.getOperatorName());
                    logDTO.setAction(log.getAction());
                    logDTO.setContent(log.getContent());
                    logDTO.setPreviousStatus(log.getPreviousStatus());
                    logDTO.setNewStatus(log.getNewStatus());
                    logDTO.setRemark(log.getRemark());
                    logDTO.setIpAddress(log.getIpAddress());
                    logDTO.setCreatedAt(log.getCreatedAt());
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
            dto.setId(task.getId());
            dto.setMerchantId(task.getMerchantId());
            dto.setTitle(task.getTitle());
            dto.setDescription(task.getDescription());
            dto.setType(task.getType());
            dto.setPriority(task.getPriority() != null ? task.getPriority().name() : null);
            dto.setStatus(task.getStatus() != null ? task.getStatus() : null);
            dto.setCreatorId(task.getCreatorId());
            dto.setCreatorName(task.getCreatorName());
            dto.setOwnerId(task.getOwnerId());
            dto.setOwnerName(task.getOwnerName());
            dto.setPlannedStartTime(task.getPlannedStartTime());
            dto.setPlannedEndTime(task.getPlannedEndTime());
            dto.setActualStartTime(task.getActualStartTime());
            dto.setActualEndTime(task.getActualEndTime());
            dto.setProgress(task.getProgress());
            dto.setCreatedAt(task.getCreatedAt());
            dto.setUpdatedAt(task.getUpdatedAt());
            result.add(dto);
        }
        
        return result;
    }

    @Override
    public OaTaskDTO getTaskDetail(Long taskId, Long userId) {
        OaTask task = getById(taskId.intValue());
        if (task == null) {
            throw new BusinessException("任务不存在");
        }
        
        OaTaskDTO dto = new OaTaskDTO();
        BeanUtils.copyProperties(task, dto);
        
        List<OaTaskLog> logs = taskLogMapper.findByTaskId(taskId);
        List<OaTaskLogDTO> logDTOs = new ArrayList<>();
        for (OaTaskLog log : logs) {
            OaTaskLogDTO logDTO = new OaTaskLogDTO();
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
            .in(OaTask::getStatus, "pending", "in_progress")
            .isNotNull(OaTask::getPlannedEndTime));
        
        LocalDateTime now = LocalDateTime.now();
        
        for (OaTask task : activeTasks) {
            if (task.getPlannedEndTime() != null) {
                LocalDateTime dueDate = task.getPlannedEndTime();
                
                // 到期前 1 天提醒
                if (dueDate.isAfter(now) && dueDate.minusDays(1).isBefore(now)) {
                    Long receiverId = task.getOwnerId() != null ? task.getOwnerId().longValue() : task.getCreatorId().longValue();
                    
                    OaReminder reminder = OaReminder.builder()
                            .receiverId(receiverId)
                            .reminderType("TASK")
                            .relatedType("TASK")
                            .relatedId(task.getId().longValue())
                            .title("任务即将到期提醒")
                            .content("任务 \"" + task.getTitle() + "\" 即将到期，请及时完成")
                            .isRead(false)
                            .remindAt(now)
                            .createdAt(now)
                            .build();
                    reminderMapper.insert(reminder);
                }
            }
        }
    }
}
