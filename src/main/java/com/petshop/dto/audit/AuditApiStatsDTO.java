package com.petshop.dto.audit;

import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.util.List;
import java.util.Map;

/**
 * API 审计统计 DTO
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
public class AuditApiStatsDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long totalCount;

    private Long successCount;

    private Long failureCount;

    private Double successRate;

    private Long blockedCount;

    private Long avgExecutionTime;

    private Map<String, Long> methodStats;

    private Map<String, Long> userTypeStats;

    private List<Map<String, Object>> trendData;

    private List<Map<String, Object>> topApis;
}
