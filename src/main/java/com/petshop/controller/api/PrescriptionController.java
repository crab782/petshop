package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.Prescription;
import com.petshop.service.PrescriptionAuditService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/prescriptions")
public class PrescriptionController {

    @Autowired
    private PrescriptionAuditService prescriptionAuditService;

    @PostMapping("/{prescriptionId}/upload")
    public ResponseEntity<ApiResponse<Map<String, Object>>> uploadPrescriptionImages(
            @PathVariable Integer prescriptionId,
            @RequestParam("images") MultipartFile[] images,
            @RequestParam Integer userId) {
        List<String> imageUrls = prescriptionAuditService.uploadPrescriptionImages(userId, prescriptionId, images);
        Map<String, Object> result = new HashMap<>();
        result.put("imageUrls", imageUrls);
        result.put("count", imageUrls.size());
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    @PostMapping("/{prescriptionId}/submit")
    public ResponseEntity<ApiResponse<String>> submitForAudit(
            @PathVariable Integer prescriptionId) {
        boolean success = prescriptionAuditService.submitForAudit(prescriptionId);
        if (success) {
            return ResponseEntity.ok(ApiResponse.success("已提交审核"));
        } else {
            return ResponseEntity.badRequest().body(ApiResponse.error(400, "提交失败"));
        }
    }

    @PostMapping("/{prescriptionId}/audit")
    public ResponseEntity<ApiResponse<String>> auditPrescription(
            @PathVariable Integer prescriptionId,
            @RequestParam boolean approved,
            @RequestParam(required = false) String reason,
            @RequestParam Integer auditorId) {
        boolean success = prescriptionAuditService.auditPrescription(prescriptionId, approved, reason, auditorId);
        if (success) {
            return ResponseEntity.ok(ApiResponse.success("审核成功"));
        } else {
            return ResponseEntity.badRequest().body(ApiResponse.error(400, "审核失败"));
        }
    }

    @GetMapping("/{prescriptionId}/status")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getPrescriptionStatus(
            @PathVariable Integer prescriptionId) {
        String status = prescriptionAuditService.getPrescriptionStatus(prescriptionId);
        Map<String, Object> result = new HashMap<>();
        result.put("prescriptionId", prescriptionId);
        result.put("status", status);
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<ApiResponse<List<Prescription>>> getUserPrescriptions(
            @PathVariable Integer userId) {
        List<Prescription> prescriptions = prescriptionAuditService.getUserPrescriptions(userId);
        return ResponseEntity.ok(ApiResponse.success(prescriptions));
    }

    @GetMapping("/pending")
    public ResponseEntity<ApiResponse<List<Prescription>>> getPendingPrescriptions() {
        List<Prescription> prescriptions = prescriptionAuditService.getPendingPrescriptions();
        return ResponseEntity.ok(ApiResponse.success(prescriptions));
    }

    @GetMapping("/{prescriptionId}/validate")
    public ResponseEntity<ApiResponse<Map<String, Object>>> validatePrescription(
            @PathVariable Integer prescriptionId) {
        boolean isValid = prescriptionAuditService.isValidPrescription(prescriptionId);
        Map<String, Object> result = new HashMap<>();
        result.put("prescriptionId", prescriptionId);
        result.put("isValid", isValid);
        if (!isValid) {
            result.put("message", "处方无效或已过期");
        }
        return ResponseEntity.ok(ApiResponse.success(result));
    }
}
