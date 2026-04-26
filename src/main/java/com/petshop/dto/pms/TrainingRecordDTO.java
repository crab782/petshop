package com.petshop.dto.pms;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 培训记录 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TrainingRecordDTO {
    private Integer id;
    private Integer trainingId;
    private String trainingNo;
    private String trainingName;
    private Integer participantId;
    private String participantName;
    private Integer merchantId;
    private String merchantName;
    private String trainingType;
    private LocalDateTime trainingTime;
    private Integer attendanceStatus;
    private LocalDateTime checkInTime;
    private LocalDateTime checkOutTime;
    private Integer score;
    private Integer maxScore;
    private Integer passStatus;
    private String feedback;
    private Integer rating;
    private String certificateNo;
    private LocalDateTime certificateTime;
    private Integer validityPeriod;
    private LocalDateTime expiryDate;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}
