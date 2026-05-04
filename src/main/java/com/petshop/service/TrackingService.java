package com.petshop.service;

import com.petshop.dto.*;
import com.petshop.entity.TrackingEvent;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public interface TrackingService {
    void trackEvent(EventTrackingDTO dto);
    void trackEvents(BatchEventTrackingDTO dto);
    List<TrackingEvent> queryEvents(EventQueryDTO queryDTO);
    EventStatsDTO getEventStats(EventStatsQueryDTO queryDTO);
    
    Map<String, Object> getDashboardStats(LocalDateTime startTime, LocalDateTime endTime);
    Map<String, Object> getEventTrends(LocalDateTime startTime, LocalDateTime endTime, String groupBy);
    Map<String, Object> getEventDistribution(LocalDateTime startTime, LocalDateTime endTime);
    Map<String, Object> getUserActivity(LocalDateTime startTime, LocalDateTime endTime);
}
