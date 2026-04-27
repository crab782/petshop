package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.entity.TrackingEvent;
import com.petshop.mapper.TrackingEventMapper;
import com.petshop.service.EventTrackingService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
public class EventTrackingServiceImpl implements EventTrackingService {

    @Resource
    private TrackingEventMapper trackingEventMapper;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Override
    @Transactional
    public TrackingEvent trackClickEvent(Long userId, String elementId, String pageUrl, Map<String, Object> properties) {
        TrackingEvent event = new TrackingEvent();
        event.setUserId(userId);
        event.setEventType("click");
        event.setElementId(elementId);
        event.setPageUrl(pageUrl);
        event.setCreatedAt(LocalDateTime.now());
        
        if (properties != null && !properties.isEmpty()) {
            try {
                event.setProperties(objectMapper.writeValueAsString(properties));
            } catch (JsonProcessingException e) {
                event.setProperties("{}");
            }
        }
        
        trackingEventMapper.insert(event);
        return event;
    }

    @Override
    @Transactional
    public TrackingEvent trackPageView(Long userId, String pageUrl, Long duration) {
        TrackingEvent event = new TrackingEvent();
        event.setUserId(userId);
        event.setEventType("page_view");
        event.setPageUrl(pageUrl);
        event.setDuration(duration);
        event.setCreatedAt(LocalDateTime.now());
        
        trackingEventMapper.insert(event);
        return event;
    }

    @Override
    @Transactional
    public TrackingEvent trackSearchEvent(Long userId, String keyword, List<String> results) {
        TrackingEvent event = new TrackingEvent();
        event.setUserId(userId);
        event.setEventType("search");
        event.setKeyword(keyword);
        event.setCreatedAt(LocalDateTime.now());
        
        if (results != null && !results.isEmpty()) {
            try {
                event.setSearchResults(objectMapper.writeValueAsString(results));
            } catch (JsonProcessingException e) {
                event.setSearchResults("[]");
            }
        }
        
        trackingEventMapper.insert(event);
        return event;
    }

    @Override
    public List<TrackingEvent> getEventsByUserId(Long userId) {
        LambdaQueryWrapper<TrackingEvent> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(TrackingEvent::getUserId, userId)
               .orderByDesc(TrackingEvent::getCreatedAt);
        return trackingEventMapper.selectList(wrapper);
    }

    @Override
    public List<TrackingEvent> getEventsByType(String eventType) {
        LambdaQueryWrapper<TrackingEvent> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(TrackingEvent::getEventType, eventType)
               .orderByDesc(TrackingEvent::getCreatedAt);
        return trackingEventMapper.selectList(wrapper);
    }

    @Override
    public Long countEventsByType(String eventType) {
        LambdaQueryWrapper<TrackingEvent> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(TrackingEvent::getEventType, eventType);
        return trackingEventMapper.selectCount(wrapper);
    }
}
