package com.petshop.dto.pms;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 优化建议 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ImprovementSuggestionDTO {
    private Integer id;
    private String suggestionNo;
    private Integer sourceType;
    private Integer sourceId;
    private String category;
    private String title;
    private String description;
    private String currentIssue;
    private String proposedSolution;
    private Integer priority;
    private Integer severityLevel;
    private Integer status;
    private Integer submitterId;
    private String submitterName;
    private Integer merchantId;
    private String merchantName;
    private Integer assigneeId;
    private String assigneeName;
    private LocalDateTime submitTime;
    private LocalDateTime acceptTime;
    private LocalDateTime implementTime;
    private LocalDateTime completeTime;
    private String implementResult;
    private Integer impactLevel;
    private BigDecimal estimatedBenefit;
    private BigDecimal actualBenefit;
    private String rejectReason;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}
