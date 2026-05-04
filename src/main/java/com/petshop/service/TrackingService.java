package com.petshop.service;

import com.petshop.dto.*;
import com.petshop.entity.TrackingEvent;
import java.util.List;

public interface TrackingService {
    void trackEvent(EventTrackingDTO dto);
    void trackEvents(BatchEventTrackingDTO dto);
    List<TrackingEvent> queryEvents(EventQueryDTO queryDTO);
    EventStatsDTO getEventStats(EventStatsQueryDTO queryDTO);
}
