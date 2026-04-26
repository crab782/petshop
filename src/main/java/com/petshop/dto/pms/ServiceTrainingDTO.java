package com.petshop.dto.pms;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * 服务培训 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ServiceTrainingDTO {
    private Integer id;
    private String trainingNo;
    private String trainingName;
    private String trainingType;
    private String trainingCategory;
    private Integer targetAudience;
    private String description;
    private String trainingContent;
    private Integer trainerId;
    private String trainerName;
    private String trainerTitle;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private String location;
    private String onlineUrl;
    private Integer maxParticipants;
    private Integer enrolledParticipants;
    private Integer status;
    private Integer duration;
    private BigDecimal cost;
    private List<String> targetMerchants;
    private List<String> targetServices;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}
