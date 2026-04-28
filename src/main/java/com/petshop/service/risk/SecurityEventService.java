package com.petshop.service.risk;

import com.petshop.dto.response.PageResult;
import com.petshop.dto.risk.SecurityEventRequest;
import com.petshop.dto.risk.SecurityEventDTO;
import com.petshop.entity.risk.SecurityEvent;

import java.util.List;
import java.util.Map;

public interface SecurityEventService {
    SecurityEvent create(SecurityEventRequest request);
    SecurityEvent update(SecurityEventRequest request);
    void delete(Long id);
    SecurityEvent getById(Long id);
    PageResult<SecurityEvent> getPage(SecurityEventRequest request);
    List<SecurityEvent> getAll();
    List<SecurityEvent> getByType(String eventType);
    List<SecurityEvent> getByLevel(String level);
    List<SecurityEvent> getByStatus(String status);
    void handleEvent(Long id, String handleResult);
    List<Map<String, Object>> countByType();
    List<Map<String, Object>> countByLevel();
    Long countTotal();
}
