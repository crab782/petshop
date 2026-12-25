package com.petshop.service.risk.impl;

import com.petshop.service.risk.SecurityEventService;

import com.petshop.dto.response.PageResult;
import com.petshop.dto.risk.SecurityEventRequest;
import com.petshop.dto.risk.SecurityEventDTO;
import com.petshop.entity.risk.SecurityEvent;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class SecurityEventServiceImpl implements SecurityEventService {

    @Override
    public SecurityEvent create(SecurityEventRequest request) {
        return null;
    }

    @Override
    public SecurityEvent update(SecurityEventRequest request) {
        return null;
    }

    @Override
    public void delete(Long id) {
        // TODO
    }

    @Override
    public SecurityEvent getById(Long id) {
        return null;
    }

    @Override
    public PageResult<SecurityEvent> getPage(SecurityEventRequest request) {
        return null;
    }

    @Override
    public List<SecurityEvent> getAll() {
        return List.of();
    }

    @Override
    public List<SecurityEvent> getByType(String eventType) {
        return List.of();
    }

    @Override
    public List<SecurityEvent> getByLevel(String level) {
        return List.of();
    }

    @Override
    public List<SecurityEvent> getByStatus(String status) {
        return List.of();
    }

    @Override
    public void handleEvent(Long id, String handleResult) {
        // TODO
    }

    @Override
    public List<Map<String, Object>> countByType() {
        return List.of();
    }

    @Override
    public List<Map<String, Object>> countByLevel() {
        return List.of();
    }

    @Override
    public Long countTotal() {
        return 0L;
    }

    @Override
    public PageResult<SecurityEvent> getList(Integer page, Integer size, String eventType, String eventLevel, String handleStatus, String startTime, String endTime) {
        return null;
    }

    @Override
    public SecurityEvent getDetail(Long id) {
        return null;
    }

    @Override
    public void handleSecurityEvent(Long id, String handleType, String handleRemark) {
        // TODO
    }

    @Override
    public Map<String, Object> getStatistics(String startTime, String endTime) {
        return Map.of();
    }

    @Override
    public void batchHandleSecurityEvent(List<Long> ids, String handleType, String handleRemark) {
        // TODO
    }

}