package com.petshop.dto.pms;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 运营项目 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OperationProjectDTO {
    private Integer id;
    private String projectNo;
    private String projectName;
    private String projectType;
    private Integer priority;
    private Integer status;
    private String description;
    private String goals;
    private Integer ownerId;
    private String ownerName;
    private Integer merchantId;
    private String merchantName;
    private LocalDate startDate;
    private LocalDate endDate;
    private LocalDate actualStartDate;
    private LocalDate actualEndDate;
    private BigDecimal budget;
    private BigDecimal actualCost;
    private Integer progress;
    private Integer riskLevel;
    private Integer totalTasks;
    private Integer completedTasks;
    private Integer delayedTasks;
    private String currentPhase;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;

    private Long totalCount;
    private Long ongoingCount;
    private Long completedCount;
    private Long planningCount;
}
