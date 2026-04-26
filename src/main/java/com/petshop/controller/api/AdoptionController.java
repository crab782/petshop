package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.AdoptionApplication;
import com.petshop.entity.Product;
import com.petshop.service.AdoptionAuditService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/adoptions")
public class AdoptionController {

    @Autowired
    private AdoptionAuditService adoptionAuditService;

    @PostMapping("/apply")
    public ResponseEntity<ApiResponse<AdoptionApplication>> submitApplication(
            @RequestBody AdoptionApplication application) {
        AdoptionApplication result = adoptionAuditService.submitApplication(application);
        return ResponseEntity.ok(ApiResponse.success(result));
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
            return ResponseEntity.badRequest().body(ApiResponse.error(400, "审核失败"));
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
            return ResponseEntity.badRequest().body(ApiResponse.error(400, "取消失败"));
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
            return ResponseEntity.badRequest().body(ApiResponse.error(400, "更新失败"));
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
