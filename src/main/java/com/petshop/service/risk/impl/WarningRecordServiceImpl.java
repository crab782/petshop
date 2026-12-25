package com.petshop.service.risk.impl;

import com.petshop.service.risk.WarningRecordService;

import com.petshop.dto.response.PageResult;
import com.petshop.entity.risk.WarningRecord;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class WarningRecordServiceImpl implements WarningRecordService {

    @Override
    public WarningRecord getById(Long id) {
        return null;
    }

    @Override
    public PageResult<WarningRecord> getPage(Integer pageNum, Integer pageSize, String warningType, String status) {
        return null;
    }

    @Override
    public List<WarningRecord> getAll() {
        return List.of();
    }

    @Override
    public List<WarningRecord> getByType(String warningType) {
        return List.of();
    }

    @Override
    public List<WarningRecord> getByStatus(String status) {
        return List.of();
    }

    @Override
    public void handleWarning(Long id, String handleResult) {
        // TODO
    }

    @Override
    public List<Map<String, Object>> countByType() {
        return List.of();
    }

    @Override
    public Long countTotal() {
        return 0L;
    }

    @Override
    public Long countUnhandled() {
        return 0L;
    }

    @Override
    public PageResult<Map<String, Object>> getNotificationList(Integer page, Integer size, String notificationType, 
                                                        String sendStatus, String startTime, String endTime) {
        return null;
    }

    @Override
    public void resendNotification(Long id) {
        // TODO
    }

    @Override
    public Map<String, Object> getStatistics(String startTime, String endTime) {
        return Map.of();
    }

}