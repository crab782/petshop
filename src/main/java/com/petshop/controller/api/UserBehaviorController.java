package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.User;
import com.petshop.entity.UserBehaviorLog;
import com.petshop.exception.UnauthorizedException;
import com.petshop.mapper.UserMapper;
import com.petshop.service.UserBehaviorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/behavior")
public class UserBehaviorController {

    @Autowired
    private UserBehaviorService userBehaviorService;

    @Autowired
    private UserMapper userMapper;

    @PostMapping("/record")
    public ResponseEntity<ApiResponse<UserBehaviorLog>> recordBehavior(@RequestBody UserBehaviorLog log) {
        try {
            User currentUser = getCurrentUser();
            if (log.getUserId() == null) {
                log.setUserId(currentUser.getId().longValue());
            }
            UserBehaviorLog savedLog = userBehaviorService.recordBehavior(log);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("行为记录成功", savedLog));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "记录行为失败：" + e.getMessage()));
        }
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<ApiResponse<List<UserBehaviorLog>>> getBehaviorsByUserId(
            @PathVariable Long userId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startTime,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endTime) {
        try {
            User currentUser = getCurrentUser();
            if (!currentUser.getId().equals(userId.intValue())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权查看其他用户的行为记录"));
            }
            List<UserBehaviorLog> behaviors = userBehaviorService.getBehaviorsByUserId(userId, startTime, endTime);
            return ResponseEntity.ok(ApiResponse.success(behaviors));
        } catch (UnauthorizedException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error(401, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取行为记录失败：" + e.getMessage()));
        }
    }

    @GetMapping("/statistics")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getBehaviorStatistics(
            @RequestParam(required = false) Long userId,
            @RequestParam(required = false) String behaviorType,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startTime,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endTime) {
        try {
            User currentUser = getCurrentUser();
            if (userId == null) {
                userId = currentUser.getId().longValue();
            } else if (!currentUser.getId().equals(userId.intValue())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权查看其他用户的行为统计"));
            }
            Map<String, Object> statistics = userBehaviorService.getBehaviorStatistics(userId, behaviorType, startTime, endTime);
            return ResponseEntity.ok(ApiResponse.success(statistics));
        } catch (UnauthorizedException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error(401, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取行为统计失败：" + e.getMessage()));
        }
    }

    @GetMapping("/count")
    public ResponseEntity<ApiResponse<Long>> countBehaviors(
            @RequestParam(required = false) Long userId,
            @RequestParam(required = false) String behaviorType,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startTime,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endTime) {
        try {
            User currentUser = getCurrentUser();
            if (userId == null) {
                userId = currentUser.getId().longValue();
            } else if (!currentUser.getId().equals(userId.intValue())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权查看其他用户的行为统计"));
            }
            Long count = userBehaviorService.countBehaviors(userId, behaviorType, startTime, endTime);
            return ResponseEntity.ok(ApiResponse.success(count));
        } catch (UnauthorizedException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error(401, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "统计行为失败：" + e.getMessage()));
        }
    }

    private User getCurrentUser() {
        org.springframework.security.core.Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())) {
            throw new UnauthorizedException("未授权访问，请先登录");
        }
        String phone;
        if (authentication.getPrincipal() instanceof UserDetails) {
            phone = ((UserDetails) authentication.getPrincipal()).getUsername();
        } else {
            phone = authentication.getPrincipal().toString();
        }
        User user = userMapper.selectByPhone(phone);
        if (user == null) {
            throw new UnauthorizedException("用户不存在");
        }
        return user;
    }
}
