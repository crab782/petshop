package com.petshop.controller;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.BatchEventTrackingDTO;
import com.petshop.dto.EventQueryDTO;
import com.petshop.dto.EventStatsDTO;
import com.petshop.dto.EventStatsQueryDTO;
import com.petshop.dto.EventTrackingDTO;
import com.petshop.entity.TrackingEvent;
import com.petshop.service.TrackingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/tracking")
@Tag(name = "Analytics Tracking", description = "Analytics tracking API")
public class TrackingController {
    
    @Autowired
    private TrackingService trackingService;
    
    @PostMapping("/events")
    @Operation(summary = "Track a single event", description = "Receive and store a single tracking event")
    public ApiResponse<Void> trackEvent(@Valid @RequestBody EventTrackingDTO dto) {
        trackingService.trackEvent(dto);
        return ApiResponse.success(null);
    }
    
    @PostMapping("/events/batch")
    @Operation(summary = "Track multiple events", description = "Receive and store multiple tracking events in batch")
    public ApiResponse<Void> trackEvents(@Valid @RequestBody BatchEventTrackingDTO dto) {
        trackingService.trackEvents(dto);
        return ApiResponse.success(null);
    }
    
    @GetMapping("/events")
    @Operation(summary = "Query events", description = "Query tracking events with filters and pagination")
    public ApiResponse<List<TrackingEvent>> queryEvents(EventQueryDTO queryDTO) {
        List<TrackingEvent> events = trackingService.queryEvents(queryDTO);
        return ApiResponse.success(events);
    }
    
    @GetMapping("/events/stats")
    @Operation(summary = "Get event statistics", description = "Get aggregated event statistics")
    public ApiResponse<EventStatsDTO> getEventStats(EventStatsQueryDTO queryDTO) {
        EventStatsDTO stats = trackingService.getEventStats(queryDTO);
        return ApiResponse.success(stats);
    }
    
    @GetMapping("/dashboard/stats")
    @Operation(summary = "Get dashboard statistics", description = "Get aggregated statistics for the dashboard")
    public ApiResponse<Map<String, Object>> getDashboardStats(
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startTime,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endTime
    ) {
        if (startTime == null) {
            startTime = LocalDateTime.now().minusDays(7);
        }
        if (endTime == null) {
            endTime = LocalDateTime.now();
        }
        Map<String, Object> stats = trackingService.getDashboardStats(startTime, endTime);
        return ApiResponse.success(stats);
    }
    
    @GetMapping("/dashboard/trends")
    @Operation(summary = "Get event trends", description = "Get event trends over time")
    public ApiResponse<Map<String, Object>> getEventTrends(
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startTime,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endTime,
        @RequestParam(defaultValue = "day") String groupBy
    ) {
        if (startTime == null) {
            startTime = LocalDateTime.now().minusDays(7);
        }
        if (endTime == null) {
            endTime = LocalDateTime.now();
        }
        Map<String, Object> trends = trackingService.getEventTrends(startTime, endTime, groupBy);
        return ApiResponse.success(trends);
    }
    
    @GetMapping("/dashboard/events")
    @Operation(summary = "Get event distribution", description = "Get event distribution by name and device type")
    public ApiResponse<Map<String, Object>> getEventDistribution(
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startTime,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endTime
    ) {
        if (startTime == null) {
            startTime = LocalDateTime.now().minusDays(7);
        }
        if (endTime == null) {
            endTime = LocalDateTime.now();
        }
        Map<String, Object> distribution = trackingService.getEventDistribution(startTime, endTime);
        return ApiResponse.success(distribution);
    }
    
    @GetMapping("/dashboard/users")
    @Operation(summary = "Get user activity", description = "Get user activity statistics")
    public ApiResponse<Map<String, Object>> getUserActivity(
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startTime,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endTime
    ) {
        if (startTime == null) {
            startTime = LocalDateTime.now().minusDays(7);
        }
        if (endTime == null) {
            endTime = LocalDateTime.now();
        }
        Map<String, Object> activity = trackingService.getUserActivity(startTime, endTime);
        return ApiResponse.success(activity);
    }
}
