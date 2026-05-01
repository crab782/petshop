package com.petshop.service.risk.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.risk.DataAccessLogRequest;
import com.petshop.dto.response.PageResult;
import com.petshop.entity.risk.DataAccessLog;
import com.petshop.mapper.risk.DataAccessLogMapper;
import com.petshop.service.risk.DataAccessLogService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class DataAccessLogServiceImpl implements DataAccessLogService {

    private final DataAccessLogMapper dataAccessLogMapper;

    @Override
    public void createAccessLog(DataAccessLog accessLog) {
        accessLog.setCreateTime(LocalDateTime.now());
        dataAccessLogMapper.insert(accessLog);
    }

    @Override
    public PageResult<DataAccessLog> getPage(DataAccessLogRequest request) {
        Page<DataAccessLog> page = new Page<>(request.getPageNum(), request.getPageSize());
        LambdaQueryWrapper<DataAccessLog> wrapper = new LambdaQueryWrapper<>();
        
        if (request.getUserId() != null) {
            wrapper.eq(DataAccessLog::getUserId, request.getUserId());
        }
        if (request.getAccessType() != null) {
            wrapper.eq(DataAccessLog::getAccessType, request.getAccessType());
        }
        if (request.getStartTime() != null) {
            wrapper.ge(DataAccessLog::getCreateTime, request.getStartTime());
        }
        if (request.getEndTime() != null) {
            wrapper.le(DataAccessLog::getCreateTime, request.getEndTime());
        }
        wrapper.orderByDesc(DataAccessLog::getCreateTime);
        
        Page<DataAccessLog> result = dataAccessLogMapper.selectPage(page, wrapper);
        
        return PageResult.<DataAccessLog>builder()
                .list(result.getRecords())
                .total(result.getTotal())
                .pageNum((int) result.getCurrent())
                .pageSize((int) result.getSize())
                .pages((int) result.getPages())
                .build();
    }

    @Override
    public DataAccessLog getById(Long id) {
        return dataAccessLogMapper.selectById(id);
    }

    @Override
    public void markAsCompliant(Long id, Long operatorId) {
        DataAccessLog accessLog = dataAccessLogMapper.selectById(id);
        if (accessLog != null) {
            accessLog.setIsCompliant(true);
            dataAccessLogMapper.updateById(accessLog);
        }
    }

    @Override
    public void markAsNonCompliant(Long id, String reason, Long operatorId) {
        DataAccessLog accessLog = dataAccessLogMapper.selectById(id);
        if (accessLog != null) {
            accessLog.setIsCompliant(false);
            accessLog.setNonCompliantReason(reason);
            dataAccessLogMapper.updateById(accessLog);
        }
    }

    @Override
    public Long countAccess(Long userId, String dataType, LocalDateTime startTime, LocalDateTime endTime) {
        LambdaQueryWrapper<DataAccessLog> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(DataAccessLog::getUserId, userId);
        if (dataType != null) {
            wrapper.eq(DataAccessLog::getDataType, dataType);
        }
        if (startTime != null) {
            wrapper.ge(DataAccessLog::getCreateTime, startTime);
        }
        if (endTime != null) {
            wrapper.le(DataAccessLog::getCreateTime, endTime);
        }
        return dataAccessLogMapper.selectCount(wrapper);
    }

    @Override
    public List<DataAccessLog> getAbnormalAccessList(Integer limit) {
        LambdaQueryWrapper<DataAccessLog> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(DataAccessLog::getIsCompliant, false)
                .orderByDesc(DataAccessLog::getCreateTime)
                .last("LIMIT " + limit);
        return dataAccessLogMapper.selectList(wrapper);
    }
}
