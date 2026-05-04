package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.*;
import com.petshop.entity.TrackingEvent;
import com.petshop.entity.TrackingEventProperty;
import com.petshop.entity.TrackingSession;
import com.petshop.entity.TrackingUser;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.TrackingEventMapper;
import com.petshop.mapper.TrackingEventPropertyMapper;
import com.petshop.mapper.TrackingSessionMapper;
import com.petshop.mapper.TrackingUserMapper;
import com.petshop.service.TrackingService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
public class TrackingServiceImpl implements TrackingService {

    private static final Logger logger = LoggerFactory.getLogger(TrackingServiceImpl.class);
    private static final Pattern EVENT_NAME_PATTERN = Pattern.compile("^[a-zA-Z0-9_]+$");

    private final TrackingEventMapper trackingEventMapper;
    private final TrackingEventPropertyMapper trackingEventPropertyMapper;
    private final TrackingSessionMapper trackingSessionMapper;
    private final TrackingUserMapper trackingUserMapper;

    public TrackingServiceImpl(TrackingEventMapper trackingEventMapper,
                               TrackingEventPropertyMapper trackingEventPropertyMapper,
                               TrackingSessionMapper trackingSessionMapper,
                               TrackingUserMapper trackingUserMapper) {
        this.trackingEventMapper = trackingEventMapper;
        this.trackingEventPropertyMapper = trackingEventPropertyMapper;
        this.trackingSessionMapper = trackingSessionMapper;
        this.trackingUserMapper = trackingUserMapper;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void trackEvent(EventTrackingDTO dto) {
        validateEvent(dto);
        
        if (isDuplicateEvent(dto.getEventId())) {
            logger.warn("Duplicate event detected, skipping: {}", dto.getEventId());
            return;
        }

        processUserIdentity(dto);
        processSession(dto);

        TrackingEvent event = convertToEntity(dto);
        trackingEventMapper.insert(event);

        saveEventProperties(dto.getEventId(), dto.getProperties());

        logger.debug("Event tracked successfully: {}", dto.getEventId());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void trackEvents(BatchEventTrackingDTO dto) {
        int successCount = 0;
        int failureCount = 0;
        List<String> failedEventIds = new ArrayList<>();

        for (EventTrackingDTO eventDTO : dto.getEvents()) {
            try {
                trackEvent(eventDTO);
                successCount++;
            } catch (Exception e) {
                failureCount++;
                failedEventIds.add(eventDTO.getEventId());
                logger.error("Failed to track event: {}", eventDTO.getEventId(), e);
            }
        }

        logger.info("Batch tracking completed. Success: {}, Failure: {}", successCount, failureCount);
        
        if (failureCount > 0) {
            logger.warn("Failed event IDs: {}", failedEventIds);
        }
    }

    @Override
    public List<TrackingEvent> queryEvents(EventQueryDTO queryDTO) {
        LambdaQueryWrapper<TrackingEvent> wrapper = new LambdaQueryWrapper<>();

        if (queryDTO.getEventName() != null && !queryDTO.getEventName().isEmpty()) {
            wrapper.eq(TrackingEvent::getEventName, queryDTO.getEventName());
        }
        if (queryDTO.getEventCategory() != null && !queryDTO.getEventCategory().isEmpty()) {
            wrapper.eq(TrackingEvent::getEventCategory, queryDTO.getEventCategory());
        }
        if (queryDTO.getUserId() != null) {
            wrapper.eq(TrackingEvent::getUserId, queryDTO.getUserId());
        }
        if (queryDTO.getSessionId() != null && !queryDTO.getSessionId().isEmpty()) {
            wrapper.eq(TrackingEvent::getSessionId, queryDTO.getSessionId());
        }
        if (queryDTO.getDeviceId() != null && !queryDTO.getDeviceId().isEmpty()) {
            wrapper.eq(TrackingEvent::getDeviceId, queryDTO.getDeviceId());
        }
        if (queryDTO.getDeviceType() != null && !queryDTO.getDeviceType().isEmpty()) {
            wrapper.eq(TrackingEvent::getDeviceType, queryDTO.getDeviceType());
        }
        if (queryDTO.getStartTime() != null) {
            wrapper.ge(TrackingEvent::getTimestamp, queryDTO.getStartTime());
        }
        if (queryDTO.getEndTime() != null) {
            wrapper.le(TrackingEvent::getTimestamp, queryDTO.getEndTime());
        }

        if ("asc".equalsIgnoreCase(queryDTO.getSortOrder())) {
            wrapper.orderByAsc(TrackingEvent::getTimestamp);
        } else {
            wrapper.orderByDesc(TrackingEvent::getTimestamp);
        }

        int offset = (queryDTO.getPage() - 1) * queryDTO.getSize();
        wrapper.last("LIMIT " + queryDTO.getSize() + " OFFSET " + offset);

        return trackingEventMapper.selectList(wrapper);
    }

    @Override
    public EventStatsDTO getEventStats(EventStatsQueryDTO queryDTO) {
        LambdaQueryWrapper<TrackingEvent> wrapper = new LambdaQueryWrapper<>();

        if (queryDTO.getStartTime() != null) {
            wrapper.ge(TrackingEvent::getTimestamp, queryDTO.getStartTime());
        }
        if (queryDTO.getEndTime() != null) {
            wrapper.le(TrackingEvent::getTimestamp, queryDTO.getEndTime());
        }

        List<TrackingEvent> events = trackingEventMapper.selectList(wrapper);

        EventStatsDTO statsDTO = new EventStatsDTO();
        statsDTO.setStartTime(queryDTO.getStartTime());
        statsDTO.setEndTime(queryDTO.getEndTime());
        statsDTO.setTotalEvents((long) events.size());

        Map<String, Long> eventsByCategory = new HashMap<>();
        Map<String, Long> eventsByName = new HashMap<>();
        Map<String, Long> eventsByDeviceType = new HashMap<>();

        for (TrackingEvent event : events) {
            String category = event.getEventCategory() != null ? event.getEventCategory() : "unknown";
            eventsByCategory.merge(category, 1L, Long::sum);

            String name = event.getEventName() != null ? event.getEventName() : "unknown";
            eventsByName.merge(name, 1L, Long::sum);

            String deviceType = event.getDeviceType() != null ? event.getDeviceType() : "unknown";
            eventsByDeviceType.merge(deviceType, 1L, Long::sum);
        }

        statsDTO.setEventsByCategory(eventsByCategory);
        statsDTO.setEventsByName(eventsByName);
        statsDTO.setEventsByDeviceType(eventsByDeviceType);

        long uniqueUsers = events.stream()
                .map(TrackingEvent::getUserId)
                .filter(id -> id != null)
                .distinct()
                .count();
        statsDTO.setUniqueUsers(uniqueUsers);

        long uniqueSessions = events.stream()
                .map(TrackingEvent::getSessionId)
                .filter(id -> id != null)
                .distinct()
                .count();
        statsDTO.setUniqueSessions(uniqueSessions);

        return statsDTO;
    }

    @Override
    public Map<String, Object> getDashboardStats(LocalDateTime startTime, LocalDateTime endTime) {
        Map<String, Object> stats = new HashMap<>();
        
        Long totalEvents = trackingEventMapper.selectCount(
            new LambdaQueryWrapper<TrackingEvent>()
                .between(TrackingEvent::getTimestamp, startTime, endTime)
        );
        stats.put("totalEvents", totalEvents);
        
        Long uniqueUsers = trackingEventMapper.selectCount(
            new LambdaQueryWrapper<TrackingEvent>()
                .between(TrackingEvent::getTimestamp, startTime, endTime)
                .isNotNull(TrackingEvent::getUserId)
                .groupBy(TrackingEvent::getUserId)
        );
        stats.put("uniqueUsers", uniqueUsers);
        
        Long uniqueSessions = trackingEventMapper.selectCount(
            new LambdaQueryWrapper<TrackingEvent>()
                .between(TrackingEvent::getTimestamp, startTime, endTime)
                .groupBy(TrackingEvent::getSessionId)
        );
        stats.put("uniqueSessions", uniqueSessions);
        
        Map<String, Long> eventsByCategory = trackingEventMapper.selectList(
            new LambdaQueryWrapper<TrackingEvent>()
                .select(TrackingEvent::getEventCategory)
                .between(TrackingEvent::getTimestamp, startTime, endTime)
                .isNotNull(TrackingEvent::getEventCategory)
                .groupBy(TrackingEvent::getEventCategory)
        ).stream()
         .collect(Collectors.groupingBy(
             TrackingEvent::getEventCategory,
             Collectors.counting()
         ));
        stats.put("eventsByCategory", eventsByCategory);
        
        return stats;
    }

    @Override
    public Map<String, Object> getEventTrends(LocalDateTime startTime, LocalDateTime endTime, String groupBy) {
        Map<String, Object> trends = new HashMap<>();
        List<Map<String, Object>> timeSeries = new ArrayList<>();
        
        List<TrackingEvent> events = trackingEventMapper.selectList(
            new LambdaQueryWrapper<TrackingEvent>()
                .between(TrackingEvent::getTimestamp, startTime, endTime)
                .orderByAsc(TrackingEvent::getTimestamp)
        );
        
        DateTimeFormatter formatter;
        ChronoUnit truncationUnit;
        
        switch (groupBy.toLowerCase()) {
            case "hour":
                formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:00");
                truncationUnit = ChronoUnit.HOURS;
                break;
            case "week":
                formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");
                truncationUnit = ChronoUnit.DAYS;
                break;
            case "day":
            default:
                formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");
                truncationUnit = ChronoUnit.DAYS;
                break;
        }
        
        Map<String, Long> eventsByTime = events.stream()
            .collect(Collectors.groupingBy(
                event -> event.getTimestamp().truncatedTo(truncationUnit).format(formatter),
                Collectors.counting()
            ));
        
        eventsByTime.forEach((time, count) -> {
            Map<String, Object> point = new HashMap<>();
            point.put("time", time);
            point.put("count", count);
            timeSeries.add(point);
        });
        
        timeSeries.sort((a, b) -> ((String) a.get("time")).compareTo((String) b.get("time")));
        
        trends.put("timeSeries", timeSeries);
        trends.put("groupBy", groupBy);
        trends.put("totalPoints", timeSeries.size());
        
        return trends;
    }

    @Override
    public Map<String, Object> getEventDistribution(LocalDateTime startTime, LocalDateTime endTime) {
        Map<String, Object> distribution = new HashMap<>();
        
        Map<String, Long> eventsByName = trackingEventMapper.selectList(
            new LambdaQueryWrapper<TrackingEvent>()
                .select(TrackingEvent::getEventName)
                .between(TrackingEvent::getTimestamp, startTime, endTime)
                .groupBy(TrackingEvent::getEventName)
        ).stream()
         .collect(Collectors.groupingBy(
             TrackingEvent::getEventName,
             Collectors.counting()
         ));
        distribution.put("eventsByName", eventsByName);
        
        Map<String, Long> eventsByDeviceType = trackingEventMapper.selectList(
            new LambdaQueryWrapper<TrackingEvent>()
                .select(TrackingEvent::getDeviceType)
                .between(TrackingEvent::getTimestamp, startTime, endTime)
                .isNotNull(TrackingEvent::getDeviceType)
                .groupBy(TrackingEvent::getDeviceType)
        ).stream()
         .collect(Collectors.groupingBy(
             TrackingEvent::getDeviceType,
             Collectors.counting()
         ));
        distribution.put("eventsByDeviceType", eventsByDeviceType);
        
        return distribution;
    }

    @Override
    public Map<String, Object> getUserActivity(LocalDateTime startTime, LocalDateTime endTime) {
        Map<String, Object> activity = new HashMap<>();
        
        List<TrackingSession> sessions = trackingSessionMapper.selectList(
            new LambdaQueryWrapper<TrackingSession>()
                .between(TrackingSession::getStartTime, startTime, endTime)
        );
        
        long totalSessions = sessions.size();
        activity.put("totalSessions", totalSessions);
        
        long uniqueUsers = sessions.stream()
            .map(TrackingSession::getUserId)
            .filter(id -> id != null)
            .distinct()
            .count();
        activity.put("uniqueUsers", uniqueUsers);
        
        double avgEventsPerSession = sessions.stream()
            .mapToInt(TrackingSession::getEventsCount)
            .average()
            .orElse(0.0);
        activity.put("avgEventsPerSession", avgEventsPerSession);
        
        double avgPageViewsPerSession = sessions.stream()
            .mapToInt(TrackingSession::getPageViews)
            .average()
            .orElse(0.0);
        activity.put("avgPageViewsPerSession", avgPageViewsPerSession);
        
        Map<String, Long> sessionsByDevice = trackingEventMapper.selectList(
            new LambdaQueryWrapper<TrackingEvent>()
                .select(TrackingEvent::getSessionId, TrackingEvent::getDeviceType)
                .between(TrackingEvent::getTimestamp, startTime, endTime)
                .isNotNull(TrackingEvent::getDeviceType)
                .groupBy(TrackingEvent::getSessionId, TrackingEvent::getDeviceType)
        ).stream()
         .collect(Collectors.groupingBy(
             TrackingEvent::getDeviceType,
             Collectors.counting()
         ));
        activity.put("sessionsByDevice", sessionsByDevice);
        
        return activity;
    }

    @Async
    @Transactional(rollbackFor = Exception.class)
    public void trackEventAsync(EventTrackingDTO dto) {
        trackEvent(dto);
    }

    private void validateEvent(EventTrackingDTO dto) {
        if (dto.getEventId() == null || dto.getEventId().isEmpty()) {
            throw new BusinessException("事件ID不能为空");
        }
        if (dto.getEventName() == null || dto.getEventName().isEmpty()) {
            throw new BusinessException("事件名称不能为空");
        }
        if (!EVENT_NAME_PATTERN.matcher(dto.getEventName()).matches()) {
            throw new BusinessException("事件名称只能包含字母、数字和下划线");
        }
        if (dto.getSessionId() == null || dto.getSessionId().isEmpty()) {
            throw new BusinessException("会话ID不能为空");
        }
        if (dto.getDeviceId() == null || dto.getDeviceId().isEmpty()) {
            throw new BusinessException("设备ID不能为空");
        }
        if (dto.getTimestamp() == null) {
            throw new BusinessException("时间戳不能为空");
        }
    }

    private boolean isDuplicateEvent(String eventId) {
        LambdaQueryWrapper<TrackingEvent> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(TrackingEvent::getEventId, eventId);
        return trackingEventMapper.selectCount(wrapper) > 0;
    }

    private void processUserIdentity(EventTrackingDTO dto) {
        LambdaQueryWrapper<TrackingUser> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(TrackingUser::getDeviceId, dto.getDeviceId());
        TrackingUser trackingUser = trackingUserMapper.selectOne(wrapper);

        LocalDateTime now = LocalDateTime.now();

        if (trackingUser == null) {
            trackingUser = new TrackingUser();
            trackingUser.setDeviceId(dto.getDeviceId());
            trackingUser.setUserId(dto.getUserId());
            trackingUser.setFirstVisit(now);
            trackingUser.setLastVisit(now);
            trackingUser.setVisitCount(1);
            trackingUser.setDeviceType(dto.getDeviceType());
            trackingUser.setOs(dto.getOs());
            trackingUser.setBrowser(dto.getBrowser());
            trackingUserMapper.insert(trackingUser);
            logger.debug("Created new tracking user for device: {}", dto.getDeviceId());
        } else {
            trackingUser.setLastVisit(now);
            trackingUser.setVisitCount(trackingUser.getVisitCount() + 1);
            if (dto.getUserId() != null && trackingUser.getUserId() == null) {
                trackingUser.setUserId(dto.getUserId());
            }
            if (dto.getDeviceType() != null) {
                trackingUser.setDeviceType(dto.getDeviceType());
            }
            if (dto.getOs() != null) {
                trackingUser.setOs(dto.getOs());
            }
            if (dto.getBrowser() != null) {
                trackingUser.setBrowser(dto.getBrowser());
            }
            trackingUserMapper.updateById(trackingUser);
        }
    }

    private void processSession(EventTrackingDTO dto) {
        LambdaQueryWrapper<TrackingSession> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(TrackingSession::getSessionId, dto.getSessionId());
        TrackingSession session = trackingSessionMapper.selectOne(wrapper);

        LocalDateTime now = LocalDateTime.now();

        if (session == null) {
            session = new TrackingSession();
            session.setSessionId(dto.getSessionId());
            session.setUserId(dto.getUserId());
            session.setDeviceId(dto.getDeviceId());
            session.setStartTime(now);
            session.setPageViews(0);
            session.setEventsCount(0);
            trackingSessionMapper.insert(session);
            logger.debug("Created new tracking session: {}", dto.getSessionId());
        }

        session.setEventsCount(session.getEventsCount() + 1);
        if (dto.getPageUrl() != null && !dto.getPageUrl().isEmpty()) {
            session.setPageViews(session.getPageViews() + 1);
        }
        if (dto.getUserId() != null && session.getUserId() == null) {
            session.setUserId(dto.getUserId());
        }
        trackingSessionMapper.updateById(session);
    }

    private TrackingEvent convertToEntity(EventTrackingDTO dto) {
        TrackingEvent event = new TrackingEvent();
        event.setEventId(dto.getEventId());
        event.setEventName(dto.getEventName());
        event.setEventCategory(dto.getEventCategory());
        event.setUserId(dto.getUserId());
        event.setSessionId(dto.getSessionId());
        event.setDeviceId(dto.getDeviceId());
        event.setPageUrl(dto.getPageUrl());
        event.setPageTitle(dto.getPageTitle());
        event.setReferrer(dto.getReferrer());
        event.setDeviceType(dto.getDeviceType());
        event.setOs(dto.getOs());
        event.setBrowser(dto.getBrowser());
        event.setScreenResolution(dto.getScreenResolution());

        if (dto.getTimestamp() != null) {
            event.setTimestamp(convertToLocalDateTime(dto.getTimestamp()));
        }

        return event;
    }

    private LocalDateTime convertToLocalDateTime(Long timestamp) {
        return LocalDateTime.ofInstant(Instant.ofEpochMilli(timestamp), ZoneId.systemDefault());
    }

    private void saveEventProperties(String eventId, List<EventPropertyDTO> properties) {
        if (properties == null || properties.isEmpty()) {
            return;
        }

        for (EventPropertyDTO propertyDTO : properties) {
            TrackingEventProperty property = new TrackingEventProperty();
            property.setEventId(eventId);
            property.setPropertyKey(propertyDTO.getKey());
            property.setPropertyValue(propertyDTO.getValue() != null ? propertyDTO.getValue().toString() : null);
            property.setPropertyType(propertyDTO.getType() != null ? propertyDTO.getType() : "string");
            trackingEventPropertyMapper.insert(property);
        }
    }
}
