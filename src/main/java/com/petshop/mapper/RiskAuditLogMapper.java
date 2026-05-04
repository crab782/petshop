package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.RiskAuditLog;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Mapper
@Component("baseRiskAuditLogMapper")
public interface RiskAuditLogMapper extends BaseMapper<RiskAuditLog> {

    List<RiskAuditLog> selectByContentType(@Param("contentType") String contentType);

    List<RiskAuditLog> selectByContentId(@Param("contentId") Integer contentId);

    List<RiskAuditLog> selectByEntityTypeAndEntityId(
            @Param("contentType") String contentType,
            @Param("contentId") Integer contentId
    );

    List<RiskAuditLog> selectByOperatorId(@Param("operatorId") Integer operatorId);

    List<RiskAuditLog> selectByOperatorType(@Param("operatorType") String operatorType);

    List<RiskAuditLog> selectByAction(@Param("action") String action);

    List<RiskAuditLog> selectByTimeRange(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime
    );

    List<RiskAuditLog> selectByContentTypeAndTimeRange(
            @Param("contentType") String contentType,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime
    );

    long countByContentType(@Param("contentType") String contentType);

    long countByOperatorId(@Param("operatorId") Integer operatorId);

    long countByAction(@Param("action") String action);

    long countByTimeRange(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime
    );

    long countByContentTypeAndTimeRange(
            @Param("contentType") String contentType,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime
    );

    List<Map<String, Object>> getActionStatistics(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime
    );

    List<Map<String, Object>> getContentTypeStatistics(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime
    );

    List<Map<String, Object>> getOperatorTypeStatistics(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime
    );

    int deleteExpiredLogs(@Param("expiryDate") LocalDateTime expiryDate);
}
