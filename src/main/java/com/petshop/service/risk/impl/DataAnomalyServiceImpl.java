package com.petshop.service.risk.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.risk.DataAnomalyRequest;
import com.petshop.dto.response.PageResult;
import com.petshop.entity.risk.DataAnomaly;
import com.petshop.mapper.risk.DataAnomalyMapper;
import com.petshop.service.risk.DataAnomalyService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class DataAnomalyServiceImpl implements DataAnomalyService {

    private final DataAnomalyMapper dataAnomalyMapper;

    @Override
    public void createAnomaly(DataAnomaly anomaly) {
        anomaly.setCreateTime(LocalDateTime.now());
        anomaly.setUpdateTime(LocalDateTime.now());
        dataAnomalyMapper.insert(anomaly);
    }

    @Override
    public PageResult<DataAnomaly> getPage(DataAnomalyRequest request) {
        Page<DataAnomaly> page = new Page<>(request.getPageNum(), request.getPageSize());
        LambdaQueryWrapper<DataAnomaly> wrapper = new LambdaQueryWrapper<>();
        
        if (request.getAnomalyType() != null) {
            wrapper.eq(DataAnomaly::getAnomalyType, request.getAnomalyType());
        }
        if (request.getProcessStatus() != null) {
            wrapper.eq(DataAnomaly::getHandleStatus, request.getProcessStatus());
        }
        if (request.getUserId() != null) {
            wrapper.eq(DataAnomaly::getUserId, request.getUserId());
        }
        if (request.getStartTime() != null) {
            wrapper.ge(DataAnomaly::getCreateTime, request.getStartTime());
        }
        if (request.getEndTime() != null) {
            wrapper.le(DataAnomaly::getCreateTime, request.getEndTime());
        }
        wrapper.orderByDesc(DataAnomaly::getCreateTime);
        
        Page<DataAnomaly> result = dataAnomalyMapper.selectPage(page, wrapper);
        
        return PageResult.<DataAnomaly>builder()
                .list(result.getRecords())
                .total(result.getTotal())
                .pageNum((int) result.getCurrent())
                .pageSize((int) result.getSize())
                .pages((int) result.getPages())
                .build();
    }

    @Override
    public DataAnomaly getById(Long id) {
        return dataAnomalyMapper.selectById(id);
    }

    @Override
    public void handleAnomaly(Long id, String handleStatus, String handleDescription, Long handlerId) {
        DataAnomaly anomaly = dataAnomalyMapper.selectById(id);
        if (anomaly != null) {
            anomaly.setHandleStatus(handleStatus);
            anomaly.setHandleDescription(handleDescription);
            anomaly.setHandlerId(handlerId);
            anomaly.setHandleTime(LocalDateTime.now());
            anomaly.setUpdateTime(LocalDateTime.now());
            dataAnomalyMapper.updateById(anomaly);
        }
    }

    @Override
    public void ignoreAnomaly(Long id, Long handlerId) {
        DataAnomaly anomaly = dataAnomalyMapper.selectById(id);
        if (anomaly != null) {
            anomaly.setHandleStatus("ignored");
            anomaly.setHandlerId(handlerId);
            anomaly.setHandleTime(LocalDateTime.now());
            anomaly.setUpdateTime(LocalDateTime.now());
            dataAnomalyMapper.updateById(anomaly);
        }
    }

    @Override
    public List<DataAnomaly> getPendingAnomalies(Integer limit) {
        LambdaQueryWrapper<DataAnomaly> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(DataAnomaly::getHandleStatus, "pending")
                .orderByDesc(DataAnomaly::getCreateTime)
                .last("LIMIT " + limit);
        return dataAnomalyMapper.selectList(wrapper);
    }

    @Override
    public Long countAnomalies(String anomalyType, String handleStatus) {
        LambdaQueryWrapper<DataAnomaly> wrapper = new LambdaQueryWrapper<>();
        if (anomalyType != null) {
            wrapper.eq(DataAnomaly::getAnomalyType, anomalyType);
        }
        if (handleStatus != null) {
            wrapper.eq(DataAnomaly::getHandleStatus, handleStatus);
        }
        return dataAnomalyMapper.selectCount(wrapper);
    }
}
