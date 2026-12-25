package com.petshop.service.impl;

import com.petshop.service.OaTaskService;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.OaTaskDTO;
import com.petshop.dto.OaTaskRequest;
import com.petshop.entity.OaTask;
import java.util.List;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service
public class OaTaskServiceImpl extends ServiceImpl<BaseMapper<OaTask>, OaTask> implements OaTaskService {

    public OaTaskServiceImpl() { super(); }

    @Override
    public Long createTask(OaTaskRequest request, Long merchantId, Long userId) {
        return 0L;
    }

    @Override
    public boolean assignTask(Long taskId, Long assigneeId, Long userId) {
        return false;
    }

    @Override
    public boolean updateProgress(Long taskId, Integer progress, String description, Long userId) {
        return false;
    }

    @Override
    public boolean completeTask(Long taskId, Long userId) {
        return false;
    }

    @Override
    public boolean cancelTask(Long taskId, String reason, Long userId) {
        return false;
    }

    @Override
    public List<OaTaskDTO> getMyTasks(Long merchantId, Long userId, String status) {
        return List.of();
    }

    @Override
    public List<OaTaskDTO> getOverdueTasks(Long merchantId, Long userId) {
        return List.of();
    }

    @Override
    public OaTaskDTO getTaskDetail(Long taskId, Long userId) {
        return null;
    }

    @Override
    public int getTaskStats(Long merchantId, Long userId) {
        return 0;
    }

    @Override
    public void generateReminders() {
        // TODO
    }

}