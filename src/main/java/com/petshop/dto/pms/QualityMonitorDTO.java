package com.petshop.dto.pms;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 质量监控 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class QualityMonitorDTO {
    private Integer id;
    private Integer merchantId;
    private String merchantName;
    private Integer serviceId;
    private String serviceName;
    private String monitorType;
    private Integer checkItemId;
    private String checkItemName;
    private Integer score;
    private Integer maxScore;
    private BigDecimal passRate;
    private String result;
    private String checkResult;
    private String issueDescription;
    private String improvementSuggestion;
    private Integer inspectorId;
    private String inspectorName;
    private LocalDateTime inspectionTime;
    private LocalDateTime nextInspectionTime;
    private Integer status;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;

    private Integer totalRecords;
    private BigDecimal avgRating;
    private BigDecimal avgCompletionRate;
    private Integer totalComplaints;
    private Integer totalOrders;
}
