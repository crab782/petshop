package com.petshop.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.OaTaskDTO;
import com.petshop.dto.OaTaskRequest;
import com.petshop.entity.OaTask;

import java.util.List;

public interface OaTaskService extends IService<OaTask> {
    
    Long createTask(OaTaskRequest request, Long merchantId, Long userId);
    
    boolean assignTask(Long taskId, Long assigneeId, Long userId);
    
    boolean updateProgress(Long taskId, Integer progress, String description, Long userId);
    
    boolean completeTask(Long taskId, Long userId);
    
    boolean cancelTask(Long taskId, String reason, Long userId);
    
    List<OaTaskDTO> getMyTasks(Long merchantId, Long userId, String status);
    
    List<OaTaskDTO> getOverdueTasks(Long merchantId, Long userId);
    
    OaTaskDTO getTaskDetail(Long taskId, Long userId);
    
    int getTaskStats(Long merchantId, Long userId);
    
    void generateReminders();
}
