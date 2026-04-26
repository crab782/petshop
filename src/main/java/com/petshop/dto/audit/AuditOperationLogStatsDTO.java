package com.petshop.dto.audit;

import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.util.List;
import java.util.Map;

/**
 * 操作日志统计 DTO
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
public class AuditOperationLogStatsDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long totalCount;

    private Long successCount;

    private Long failureCount;

    private Double successRate;

    private Long avgExecutionTime;

    private Map<String, Long> moduleStats;

    private Map<String, Long> typeStats;

    private List<Map<String, Object>> trendData;

    private List<Map<String, Object>> topOperators;
}
