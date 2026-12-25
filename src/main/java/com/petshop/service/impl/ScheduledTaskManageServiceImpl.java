package com.petshop.service.impl;

import com.petshop.service.ScheduledTaskManageService;

import com.petshop.entity.ScheduledTask;
import org.springframework.data.domain.Page;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class ScheduledTaskManageServiceImpl implements ScheduledTaskManageService {

    @Override
    public Page<ScheduledTask> getTasks(String keyword, String type, String status, int page, int pageSize) {
        return null;
    }

    @Override
    public ScheduledTask findById(Integer id) {
        return null;
    }

    @Override
    public ScheduledTask create(ScheduledTask task) {
        return null;
    }

    @Override
    public ScheduledTask update(Integer id, ScheduledTask task) {
        return null;
    }

    @Override
    public void delete(Integer id) {
        // TODO
    }

    @Override
    public Map<String, Object> executeTask(Integer id) {
        return Map.of();
    }

}