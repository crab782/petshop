package com.petshop.controller.api;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.AdoptionApplication;
import com.petshop.entity.User;
import com.petshop.mapper.UserMapper;
import com.petshop.service.AdoptionAuditService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/adoptions")
public class AdoptionController {

    @Autowired
    private AdoptionAuditService adoptionAuditService;

    @Autowired
    private UserMapper userMapper;

    @PostMapping({"/apply", "/applications"})
    public ResponseEntity<ApiResponse<AdoptionApplication>> submitApplication(
            @RequestBody AdoptionApplication application) {
        try {
            User user = resolveCurrentUser();
            if (user != null) {
                application.setUserId(user.getId());
                if (application.getUserName() == null) {
                    application.setUserName(user.getUsername());
                }
                if (application.getUserPhone() == null) {
                    application.setUserPhone(user.getPhone());
                }
                if (application.getUserEmail() == null) {
                    application.setUserEmail(user.getEmail());
                }
            }
            AdoptionApplication result = adoptionAuditService.submitApplication(application);
            return ResponseEntity.ok(ApiResponse.success(result));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.badRequest(e.getMessage()));
        }
    }

    private User resolveCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()
                || "anonymousUser".equals(authentication.getName())) {
            return null;
        }
        String identifier = authentication.getName();
        return userMapper.selectOne(new LambdaQueryWrapper<User>()
                .eq(User::getPhone, identifier)
                .or()
                .eq(User::getEmail, identifier)
                .or()
                .eq(User::getUsername, identifier)
                .last("LIMIT 1"));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<ApiResponse<List<AdoptionApplication>>> getUserApplications(
            @PathVariable Integer userId) {
        List<AdoptionApplication> applications = adoptionAuditService.getUserApplications(userId);
        return ResponseEntity.ok(ApiResponse.success(applications));
    }

    @GetMapping("/pet/{petId}")
    public ResponseEntity<ApiResponse<List<AdoptionApplication>>> getPetApplications(
            @PathVariable Integer petId) {
        List<AdoptionApplication> applications = adoptionAuditService.getPetApplications(petId);
        return ResponseEntity.ok(ApiResponse.success(applications));
    }

    @GetMapping("/pending")
    public ResponseEntity<ApiResponse<List<AdoptionApplication>>> getPendingApplications() {
        List<AdoptionApplication> applications = adoptionAuditService.getPendingApplications();
        return ResponseEntity.ok(ApiResponse.success(applications));
    }

    @GetMapping("/{applicationId}")
    public ResponseEntity<ApiResponse<AdoptionApplication>> getApplicationDetail(
            @PathVariable Long applicationId) {
        AdoptionApplication application = adoptionAuditService.getApplicationDetail(applicationId);
        return ResponseEntity.ok(ApiResponse.success(application));
    }

    @PostMapping("/{applicationId}/audit")
    public ResponseEntity<ApiResponse<String>> auditApplication(
            @PathVariable Long applicationId,
            @RequestParam boolean approved,
            @RequestParam(required = false) String notes,
            @RequestParam Integer auditorId) {
        boolean success = adoptionAuditService.auditApplication(applicationId, approved, notes, auditorId);
        if (success) {
            return ResponseEntity.ok(ApiResponse.success("审核成功"));
        } else {
            return ResponseEntity.badRequest().body(ApiResponse.error(400));
        }
    }

    @PostMapping("/{applicationId}/cancel")
    public ResponseEntity<ApiResponse<String>> cancelApplication(
            @PathVariable Long applicationId,
            @RequestParam Integer userId) {
        boolean success = adoptionAuditService.cancelApplication(applicationId, userId);
        if (success) {
            return ResponseEntity.ok(ApiResponse.success("申请已取消"));
        } else {
            return ResponseEntity.badRequest().body(ApiResponse.error(400));
        }
    }

    @PostMapping("/{applicationId}/followup")
    public ResponseEntity<ApiResponse<String>> updateFollowUpStatus(
            @PathVariable Long applicationId,
            @RequestParam String followUpType,
            @RequestParam String status) {
        boolean success = adoptionAuditService.updateFollowUpStatus(applicationId, followUpType, status);
        if (success) {
            return ResponseEntity.ok(ApiResponse.success("回访状态已更新"));
        } else {
            return ResponseEntity.badRequest().body(ApiResponse.error(400));
        }
    }

    @PostMapping("/process-reminders")
    public ResponseEntity<ApiResponse<Map<String, Object>>> processFollowUpReminders() {
        int count = adoptionAuditService.processFollowUpReminders();
        Map<String, Object> result = new HashMap<>();
        result.put("processedCount", count);
        result.put("message", "已处理" + count + "个回访提醒");
        return ResponseEntity.ok(ApiResponse.success(result));
    }
}
