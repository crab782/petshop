package com.petshop.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserSegmentResult implements Serializable {

    private static final long serialVersionUID = 1L;

    private Integer userId;

    private String username;

    private String phone;

    private String email;

    private String segmentType;

    private String segmentName;

    private Integer segmentId;

    private BigDecimal totalConsumption;

    private Integer consumptionCount;

    private Integer petCount;

    private Integer activityScore;

    private Integer inactiveDays;

    private Integer consumptionIntervalDays;

    private BigDecimal valueScore;

    private Integer churnRiskScore;

    private String riskLevel;

    private List<String> tags;

    private Map<String, Object> metrics;

    private LocalDateTime lastLoginTime;

    private LocalDateTime lastConsumptionTime;

    private LocalDateTime identifiedAt;

    private String reason;
}
