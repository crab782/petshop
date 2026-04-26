package com.petshop.dto.audit;

import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.util.Map;

/**
 * 安全告警统计 DTO
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
public class AuditAlertStatsDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long totalCount;

    private Long pendingCount;

    private Long processingCount;

    private Long resolvedCount;

    private Map<String, Long> typeStats;

    private Map<String, Long> levelStats;

    private Double resolutionRate;

    private Long avgResolutionTime;
}
