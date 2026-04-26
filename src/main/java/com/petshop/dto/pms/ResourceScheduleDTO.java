package com.petshop.dto.pms;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

/**
 * 资源排班 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ResourceScheduleDTO {
    private Integer id;
    private Integer merchantId;
    private String merchantName;
    private Integer resourceId;
    private String resourceType;
    private String resourceName;
    private LocalDate scheduleDate;
    private LocalTime startTime;
    private LocalTime endTime;
    private Integer maxCapacity;
    private Integer bookedCount;
    private Integer availableCount;
    private Integer status;
    private String holidayType;
    private String description;
    private Integer creatorId;
    private String creatorName;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}
