package com.petshop.dto;

import jakarta.validation.constraints.Pattern;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class EventStatsQueryDTO {

    private LocalDateTime startTime;

    private LocalDateTime endTime;

    @Pattern(regexp = "^(category|name|deviceType|hour|day)$", message = "分组方式只能是category、name、deviceType、hour或day")
    private String groupBy;
}
