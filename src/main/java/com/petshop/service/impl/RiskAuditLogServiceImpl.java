package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.dto.RiskAuditLogDTO;
import com.petshop.entity.RiskAuditLog;
import com.petshop.mapper.RiskAuditLogMapper;
import com.petshop.service.RiskAuditLogService;
import com.petshop.util.excel.ExcelExportUtil;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Slf4j
@Service
public class RiskAuditLogServiceImpl implements RiskAuditLogService {

    @Autowired
    private RiskAuditLogMapper riskAuditLogMapper;

    @Autowired
    private ObjectMapper objectMapper;

    @Override
    public RiskAuditLogDTO getLogById(Integer id) {
        RiskAuditLog log = riskAuditLogMapper.selectById(id);
        return convertToDTO(log);
    }

    @Override
    public List<RiskAuditLogDTO> getLogsByContentType(String contentType) {
        List<RiskAuditLog> logs = riskAuditLogMapper.selectByContentType(contentType);
        return convertToDTOList(logs);
    }

    @Override
    public List<RiskAuditLogDTO> getLogsByContentId(Integer contentId) {
        List<RiskAuditLog> logs = riskAuditLogMapper.selectByContentId(contentId);
        return convertToDTOList(logs);
    }

    @Override
    public List<RiskAuditLogDTO> getLogsByEntityTypeAndEntityId(String contentType, Integer contentId) {
        List<RiskAuditLog> logs = riskAuditLogMapper.selectByEntityTypeAndEntityId(contentType, contentId);
        return convertToDTOList(logs);
    }

    @Override
    public List<RiskAuditLogDTO> getLogsByOperatorId(Integer operatorId) {
        List<RiskAuditLog> logs = riskAuditLogMapper.selectByOperatorId(operatorId);
        return convertToDTOList(logs);
    }

    @Override
    public List<RiskAuditLogDTO> getLogsByOperatorType(String operatorType) {
        List<RiskAuditLog> logs = riskAuditLogMapper.selectByOperatorType(operatorType);
        return convertToDTOList(logs);
    }

    @Override
    public List<RiskAuditLogDTO> getLogsByAction(String action) {
        List<RiskAuditLog> logs = riskAuditLogMapper.selectByAction(action);
        return convertToDTOList(logs);
    }

    @Override
    public List<RiskAuditLogDTO> getLogsByTimeRange(LocalDateTime startTime, LocalDateTime endTime) {
        List<RiskAuditLog> logs = riskAuditLogMapper.selectByTimeRange(startTime, endTime);
        return convertToDTOList(logs);
    }

    @Override
    public List<RiskAuditLogDTO> getLogsByContentTypeAndTimeRange(String contentType, LocalDateTime startTime, LocalDateTime endTime) {
        List<RiskAuditLog> logs = riskAuditLogMapper.selectByContentTypeAndTimeRange(contentType, startTime, endTime);
        return convertToDTOList(logs);
    }

    @Override
    public Page<RiskAuditLogDTO> getLogsByPage(int page, int size) {
        Page<RiskAuditLog> pageInfo = new Page<>(page, size);
        LambdaQueryWrapper<RiskAuditLog> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByDesc(RiskAuditLog::getCreatedAt);
        
        Page<RiskAuditLog> result = riskAuditLogMapper.selectPage(pageInfo, wrapper);
        
        Page<RiskAuditLogDTO> dtoPage = new Page<>(result.getCurrent(), result.getSize(), result.getTotal());
        dtoPage.setRecords(convertToDTOList(result.getRecords()));
        
        return dtoPage;
    }

    @Override
    public long countByContentType(String contentType) {
        return riskAuditLogMapper.countByContentType(contentType);
    }

    @Override
    public long countByOperatorId(Integer operatorId) {
        return riskAuditLogMapper.countByOperatorId(operatorId);
    }

    @Override
    public long countByAction(String action) {
        return riskAuditLogMapper.countByAction(action);
    }

    @Override
    public long countByTimeRange(LocalDateTime startTime, LocalDateTime endTime) {
        return riskAuditLogMapper.countByTimeRange(startTime, endTime);
    }

    @Override
    public long countByContentTypeAndTimeRange(String contentType, LocalDateTime startTime, LocalDateTime endTime) {
        return riskAuditLogMapper.countByContentTypeAndTimeRange(contentType, startTime, endTime);
    }

    @Override
    @Transactional
    public RiskAuditLog createLog(RiskAuditLog log) {
        log.setCreatedAt(LocalDateTime.now());
        riskAuditLogMapper.insert(log);
        return log;
    }

    @Override
    public void logAudit(RiskAuditLog log) {
        try {
            createLog(log);
        } catch (Exception e) {
            RiskAuditLogServiceImpl.log.error("记录风控审计日志失败：{}", e.getMessage(), e);
        }
    }

    @Override
    public Map<String, Object> getActionStatistics(LocalDateTime startTime, LocalDateTime endTime) {
        List<Map<String, Object>> statistics = riskAuditLogMapper.getActionStatistics(startTime, endTime);
        
        Map<String, Object> result = new HashMap<>();
        result.put("statistics", statistics);
        result.put("total", statistics.stream().mapToLong(s -> (Long) s.get("count")).sum());
        
        return result;
    }

    @Override
    public Map<String, Object> getContentTypeStatistics(LocalDateTime startTime, LocalDateTime endTime) {
        List<Map<String, Object>> statistics = riskAuditLogMapper.getContentTypeStatistics(startTime, endTime);
        
        Map<String, Object> result = new HashMap<>();
        result.put("statistics", statistics);
        result.put("total", statistics.stream().mapToLong(s -> (Long) s.get("count")).sum());
        
        return result;
    }

    @Override
    public Map<String, Object> getOperatorTypeStatistics(LocalDateTime startTime, LocalDateTime endTime) {
        List<Map<String, Object>> statistics = riskAuditLogMapper.getOperatorTypeStatistics(startTime, endTime);
        
        Map<String, Object> result = new HashMap<>();
        result.put("statistics", statistics);
        result.put("total", statistics.stream().mapToLong(s -> (Long) s.get("count")).sum());
        
        return result;
    }

    @Override
    public Map<String, Object> getDashboardStatistics(LocalDateTime startTime, LocalDateTime endTime) {
        Map<String, Object> dashboard = new HashMap<>();
        
        dashboard.put("totalLogs", countByTimeRange(startTime, endTime));
        dashboard.put("actionStats", getActionStatistics(startTime, endTime));
        dashboard.put("contentTypeStats", getContentTypeStatistics(startTime, endTime));
        dashboard.put("operatorTypeStats", getOperatorTypeStatistics(startTime, endTime));
        
        Map<String, Object> trendData = new HashMap<>();
        trendData.put("startTime", startTime);
        trendData.put("endTime", endTime);
        dashboard.put("trendData", trendData);
        
        return dashboard;
    }

    @Override
    public byte[] exportToExcel(LocalDateTime startTime, LocalDateTime endTime) throws Exception {
        List<RiskAuditLog> logs = riskAuditLogMapper.selectByTimeRange(startTime, endTime);
        return ExcelExportUtil.exportToExcel(logs, RiskAuditLog.class, "风控审计日志");
    }

    @Override
    @Transactional
    public int deleteExpiredLogs(LocalDateTime expiryDate) {
        log.info("清理过期风控审计日志，过期时间：{}", expiryDate);
        int deletedCount = riskAuditLogMapper.deleteExpiredLogs(expiryDate);
        log.info("清理完成，共删除 {} 条记录", deletedCount);
        return deletedCount;
    }

    private RiskAuditLogDTO convertToDTO(RiskAuditLog log) {
        if (log == null) {
            return null;
        }
        RiskAuditLogDTO dto = new RiskAuditLogDTO();
        BeanUtils.copyProperties(log, dto);
        return dto;
    }

    private List<RiskAuditLogDTO> convertToDTOList(List<RiskAuditLog> logs) {
        List<RiskAuditLogDTO> dtos = new ArrayList<>();
        for (RiskAuditLog log : logs) {
            dtos.add(convertToDTO(log));
        }
        return dtos;
    }
}
