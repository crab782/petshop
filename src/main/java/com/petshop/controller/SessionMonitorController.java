package com.petshop.controller;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.SessionInfoDTO;
import com.petshop.entity.UserSession;
import com.petshop.service.SessionMonitorService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tracking/sessions")
public class SessionMonitorController {

    @jakarta.annotation.Resource
    private SessionMonitorService sessionMonitorService;

    @PostMapping("/start")
    public ResponseEntity<ApiResponse<UserSession>> startSession(
            @RequestParam Long userId,
            @RequestParam String sessionId,
            @RequestParam(required = false, defaultValue = "web") String deviceType) {
        try {
            UserSession session = sessionMonitorService.startSession(userId, sessionId, deviceType);
            return ResponseEntity.ok(ApiResponse.success("会话开始成功", session));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("开始会话失败：" + e.getMessage()));
        }
    }

    @PostMapping("/end")
    public ResponseEntity<ApiResponse<UserSession>> endSession(@RequestParam String sessionId) {
        try {
            UserSession session = sessionMonitorService.endSession(sessionId);
            return ResponseEntity.ok(ApiResponse.success("会话结束成功", session));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("结束会话失败：" + e.getMessage()));
        }
    }

    @GetMapping("/duration/{sessionId}")
    public ResponseEntity<ApiResponse<Long>> getSessionDuration(@PathVariable String sessionId) {
        try {
            Long duration = sessionMonitorService.getSessionDuration(sessionId);
            return ResponseEntity.ok(ApiResponse.success(duration));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("获取会话时长失败：" + e.getMessage()));
        }
    }

    @GetMapping("/active")
    public ResponseEntity<ApiResponse<List<SessionInfoDTO>>> getActiveSessions() {
        try {
            List<SessionInfoDTO> sessions = sessionMonitorService.getActiveSessions();
            return ResponseEntity.ok(ApiResponse.success(sessions));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("获取活跃会话失败：" + e.getMessage()));
        }
    }

    @GetMapping("/{sessionId}")
    public ResponseEntity<ApiResponse<UserSession>> getSession(@PathVariable String sessionId) {
        try {
            UserSession session = sessionMonitorService.getSessionBySessionId(sessionId);
            if (session == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "会话不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success(session));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("获取会话失败：" + e.getMessage()));
        }
    }

    @GetMapping("/active/count")
    public ResponseEntity<ApiResponse<Long>> countActiveSessions() {
        try {
            Long count = sessionMonitorService.countActiveSessions();
            return ResponseEntity.ok(ApiResponse.success(count));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("统计活跃会话失败：" + e.getMessage()));
        }
    }
}
