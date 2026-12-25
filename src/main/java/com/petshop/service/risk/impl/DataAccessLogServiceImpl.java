package com.petshop.service.risk.impl;

import com.petshop.service.risk.DataAccessLogService;

import com.petshop.dto.risk.DataAccessLogDTO;
import com.petshop.dto.risk.DataAccessLogRequest;
import com.petshop.dto.response.PageResult;
import com.petshop.entity.risk.DataAccessLog;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class DataAccessLogServiceImpl implements DataAccessLogService {

    @Override
    public void createAccessLog(DataAccessLog log) {
        // TODO
    }

    @Override
    public PageResult<DataAccessLog> getPage(DataAccessLogRequest request) {
        return null;
    }

    @Override
    public DataAccessLog getById(Long id) {
        return null;
    }

    @Override
    public void markAsCompliant(Long id, Long operatorId) {
        // TODO
    }

    @Override
    public void markAsNonCompliant(Long id, String reason, Long operatorId) {
        // TODO
    }

    @Override
    public Long countAccess(Long userId, String dataType, LocalDateTime startTime, LocalDateTime endTime) {
        return 0L;
    }

    @Override
    public List<DataAccessLog> getAbnormalAccessList(Integer limit) {
        return List.of();
    }

    @Override
    public PageResult<DataAccessLog> getList(Integer page, Integer size, Long userId, String accessType, String tableName, String startTime, String endTime, String ipAddress) {
        return null;
    }

    @Override
    public DataAccessLog getDetail(Long id) {
        return null;
    }

    @Override
    public Map<String, Object> getStatistics(String startTime, String endTime) {
        return Map.of();
    }

}