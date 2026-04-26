package com.petshop.dto.audit;

import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.util.List;
import java.util.Map;

/**
 * 登录日志统计 DTO
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
public class AuditLoginStatsDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long totalCount;

    private Long successCount;

    private Long failureCount;

    private Double successRate;

    private Long abnormalCount;

    private Double abnormalRate;

    private Map<String, Long> userTypeStats;

    private Map<String, Long> deviceStats;

    private List<Map<String, Object>> trendData;

    private List<Map<String, Object>> topLocations;
}
