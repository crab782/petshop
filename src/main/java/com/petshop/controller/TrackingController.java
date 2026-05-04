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
import org.springframework.web.bind.annotation.*;

import java.util.List;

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
}
