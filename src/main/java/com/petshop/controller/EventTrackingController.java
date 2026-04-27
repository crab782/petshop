package com.petshop.controller;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.TrackingEvent;
import com.petshop.service.EventTrackingService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/tracking/events")
public class EventTrackingController {

    @jakarta.annotation.Resource
    private EventTrackingService eventTrackingService;

    @PostMapping("/click")
    public ResponseEntity<ApiResponse<TrackingEvent>> trackClick(
            @RequestParam Long userId,
            @RequestParam String elementId,
            @RequestParam String pageUrl,
            @RequestBody(required = false) Map<String, Object> properties) {
        try {
            TrackingEvent event = eventTrackingService.trackClickEvent(userId, elementId, pageUrl, properties);
            return ResponseEntity.ok(ApiResponse.success("点击事件追踪成功", event));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("追踪点击事件失败：" + e.getMessage()));
        }
    }

    @PostMapping("/page-view")
    public ResponseEntity<ApiResponse<TrackingEvent>> trackPageView(
            @RequestParam Long userId,
            @RequestParam String pageUrl,
            @RequestParam(required = false, defaultValue = "0") Long duration) {
        try {
            TrackingEvent event = eventTrackingService.trackPageView(userId, pageUrl, duration);
            return ResponseEntity.ok(ApiResponse.success("页面浏览追踪成功", event));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("追踪页面浏览失败：" + e.getMessage()));
        }
    }

    @PostMapping("/search")
    public ResponseEntity<ApiResponse<TrackingEvent>> trackSearch(
            @RequestParam Long userId,
            @RequestParam String keyword,
            @RequestBody(required = false) List<String> results) {
        try {
            TrackingEvent event = eventTrackingService.trackSearchEvent(userId, keyword, results);
            return ResponseEntity.ok(ApiResponse.success("搜索事件追踪成功", event));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("追踪搜索事件失败：" + e.getMessage()));
        }
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<ApiResponse<List<TrackingEvent>>> getEventsByUser(@PathVariable Long userId) {
        try {
            List<TrackingEvent> events = eventTrackingService.getEventsByUserId(userId);
            return ResponseEntity.ok(ApiResponse.success(events));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("查询用户事件失败：" + e.getMessage()));
        }
    }

    @GetMapping("/type/{eventType}")
    public ResponseEntity<ApiResponse<List<TrackingEvent>>> getEventsByType(@PathVariable String eventType) {
        try {
            List<TrackingEvent> events = eventTrackingService.getEventsByType(eventType);
            return ResponseEntity.ok(ApiResponse.success(events));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("查询事件失败：" + e.getMessage()));
        }
    }

    @GetMapping("/count/{eventType}")
    public ResponseEntity<ApiResponse<Long>> countEventsByType(@PathVariable String eventType) {
        try {
            Long count = eventTrackingService.countEventsByType(eventType);
            return ResponseEntity.ok(ApiResponse.success(count));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("统计事件失败：" + e.getMessage()));
        }
    }
}
