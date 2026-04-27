package com.petshop.service;

import com.petshop.entity.TrackingEvent;

import java.util.List;
import java.util.Map;

public interface EventTrackingService {

    TrackingEvent trackClickEvent(Long userId, String elementId, String pageUrl, Map<String, Object> properties);

    TrackingEvent trackPageView(Long userId, String pageUrl, Long duration);

    TrackingEvent trackSearchEvent(Long userId, String keyword, List<String> results);

    List<TrackingEvent> getEventsByUserId(Long userId);

    List<TrackingEvent> getEventsByType(String eventType);

    Long countEventsByType(String eventType);
}
