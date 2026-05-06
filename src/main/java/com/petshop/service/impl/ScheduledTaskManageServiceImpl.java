package com.petshop.service.impl;

import com.petshop.entity.ScheduledTask;
import com.petshop.service.impl.ScheduledTaskManageServiceImpl;


import com.petshop.service.ScheduledTaskManageService;


import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import java.util.Map;

@Service
public class ScheduledTaskManageServiceImpl implements ScheduledTaskManageService {

    @Override
    public Page<ScheduledTask> getTasks(String keyword, String type, String status, int page, int pageSize) {
        return new Page<>();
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
        // TODO: implement
    }

    @Override
    public Map<String, Object> executeTask(Integer id) {
        return Map.of();
    }
}
