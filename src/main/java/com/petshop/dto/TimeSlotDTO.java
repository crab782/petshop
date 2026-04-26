package com.petshop.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import java.time.LocalTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TimeSlotDTO {
    private Integer id;
    private Integer scheduleId;
    private LocalTime startTime;
    private LocalTime endTime;
    private Integer totalSlots;
    private Integer availableSlots;
    private String status;
    private String timeRange;
    private Boolean available;
}
