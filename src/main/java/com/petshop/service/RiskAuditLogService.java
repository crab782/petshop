package com.petshop.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.RiskAuditLogDTO;
import com.petshop.entity.RiskAuditLog;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public interface RiskAuditLogService {

    RiskAuditLogDTO getLogById(Integer id);

    List<RiskAuditLogDTO> getLogsByContentType(String contentType);

    List<RiskAuditLogDTO> getLogsByContentId(Integer contentId);

    List<RiskAuditLogDTO> getLogsByEntityTypeAndEntityId(String contentType, Integer contentId);

    List<RiskAuditLogDTO> getLogsByOperatorId(Integer operatorId);

    List<RiskAuditLogDTO> getLogsByOperatorType(String operatorType);

    List<RiskAuditLogDTO> getLogsByAction(String action);

    List<RiskAuditLogDTO> getLogsByTimeRange(LocalDateTime startTime, LocalDateTime endTime);

    List<RiskAuditLogDTO> getLogsByContentTypeAndTimeRange(String contentType, LocalDateTime startTime, LocalDateTime endTime);

    Page<RiskAuditLogDTO> getLogsByPage(int page, int size);

    long countByContentType(String contentType);

    long countByOperatorId(Integer operatorId);

    long countByAction(String action);

    long countByTimeRange(LocalDateTime startTime, LocalDateTime endTime);

    long countByContentTypeAndTimeRange(String contentType, LocalDateTime startTime, LocalDateTime endTime);

    RiskAuditLog createLog(RiskAuditLog log);

    void logAudit(RiskAuditLog log);

    Map<String, Object> getActionStatistics(LocalDateTime startTime, LocalDateTime endTime);

    Map<String, Object> getContentTypeStatistics(LocalDateTime startTime, LocalDateTime endTime);

    Map<String, Object> getOperatorTypeStatistics(LocalDateTime startTime, LocalDateTime endTime);

    Map<String, Object> getDashboardStatistics(LocalDateTime startTime, LocalDateTime endTime);

    byte[] exportToExcel(LocalDateTime startTime, LocalDateTime endTime) throws Exception;

    int deleteExpiredLogs(LocalDateTime expiryDate);
}
