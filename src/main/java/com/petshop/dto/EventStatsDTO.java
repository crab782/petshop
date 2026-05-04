package com.petshop.dto;

import lombok.Data;

import java.time.LocalDateTime;
import java.util.Map;

@Data
public class EventStatsDTO {

    private Long totalEvents;

    private Map<String, Long> eventsByCategory;

    private Map<String, Long> eventsByName;

    private Map<String, Long> eventsByDeviceType;

    private Long uniqueUsers;

    private Long uniqueSessions;

    private LocalDateTime startTime;

    private LocalDateTime endTime;
}
