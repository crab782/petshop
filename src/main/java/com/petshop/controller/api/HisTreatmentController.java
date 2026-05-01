package com.petshop.controller.api;

import com.petshop.dto.his.HisTreatmentFeeCalculateRequest;
import com.petshop.dto.his.HisTreatmentFeeCalculateResponse;
import com.petshop.dto.his.HisTreatmentPlanRequest;
import com.petshop.dto.his.HisTreatmentPlanResponse;
import com.petshop.dto.his.HisTreatmentRecordStatusUpdateRequest;
import com.petshop.entity.his.*;
import com.petshop.security.model.MerchantUserDetails;
import com.petshop.service.his.HisTreatmentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * HIS 诊疗管理 API 控制器
 */
@Tag(name = "HIS 诊疗管理", description = "接诊记录、诊断结果、治疗方案、处方开具、费用核算等接口")
@RestController
@RequestMapping("/api/merchant/treatments")
@RequiredArgsConstructor
public class HisTreatmentController {

    private final HisTreatmentService treatmentService;

    @PostMapping("/consultations")
    @Operation(summary = "创建接诊记录", description = "创建新的接诊记录")
    public ResponseEntity<Map<String, Object>> createConsultation(
            @RequestBody HisConsultationRecord record,
            @AuthenticationPrincipal MerchantUserDetails userDetails) {
        
        HisConsultationRecord result = treatmentService.createConsultationRecord(record, userDetails.getUserId().longValue());
        
        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "创建成功");
        response.put("data", result);
        
        return ResponseEntity.ok(response);
    }

    @GetMapping("/consultations/medical-record/{medicalRecordId}")
    @Operation(summary = "获取接诊记录列表", description = "根据病历 ID 获取接诊记录列表")
    public ResponseEntity<Map<String, Object>> getConsultations(
            @PathVariable Long medicalRecordId) {
        
        List<HisConsultationRecord> records = treatmentService.getConsultationRecords(medicalRecordId);
        
        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "查询成功");
        response.put("data", records);
        
        return ResponseEntity.ok(response);
    }

    @PostMapping("/consultations/{id}/complete")
    @Operation(summary = "完成接诊", description = "将接诊记录标记为已完成")
    public ResponseEntity<Map<String, Object>> completeConsultation(
            @PathVariable Long id,
            @AuthenticationPrincipal MerchantUserDetails userDetails) {
        
        treatmentService.completeConsultation(id, userDetails.getUserId().longValue());
        
        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "完成成功");
        
        return ResponseEntity.ok(response);
    }

    @PostMapping("/diagnoses")
    @Operation(summary = "创建诊断结果", description = "创建诊断结果")
    public ResponseEntity<Map<String, Object>> createDiagnosis(
            @RequestBody HisDiagnosisResult result,
            @AuthenticationPrincipal MerchantUserDetails userDetails) {
        
        HisDiagnosisResult diagnosis = treatmentService.createDiagnosisResult(result, userDetails.getUserId().longValue());
        
        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "创建成功");
        response.put("data", diagnosis);
        
        return ResponseEntity.ok(response);
    }

    @GetMapping("/diagnoses/medical-record/{medicalRecordId}")
    @Operation(summary = "获取诊断结果列表", description = "根据病历 ID 获取诊断结果列表")
    public ResponseEntity<Map<String, Object>> getDiagnoses(
            @PathVariable Long medicalRecordId) {
        
        List<HisDiagnosisResult> results = treatmentService.getDiagnosisResults(medicalRecordId);
        
        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "查询成功");
        response.put("data", results);
        
        return ResponseEntity.ok(response);
    }

    @PostMapping("/diagnoses/{id}/review")
    @Operation(summary = "审核诊断结果", description = "审核诊断结果（通过/拒绝）")
    public ResponseEntity<Map<String, Object>> reviewDiagnosis(
            @PathVariable Long id,
            @RequestParam String status,
            @RequestParam(required = false) String comment,
            @AuthenticationPrincipal MerchantUserDetails userDetails) {
        
        treatmentService.reviewDiagnosisResult(id, status, comment, userDetails.getUserId().longValue());
        
        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "审核成功");
        
        return ResponseEntity.ok(response);
    }

    @PostMapping("/treatment-plans")
    @Operation(summary = "创建治疗方案", description = "创建治疗方案")
    public ResponseEntity<Map<String, Object>> createTreatmentPlan(
            @RequestBody HisTreatmentPlan plan,
            @AuthenticationPrincipal MerchantUserDetails userDetails) {
        
        HisTreatmentPlan result = treatmentService.createTreatmentPlan(plan, userDetails.getUserId().longValue());
        
        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "创建成功");
        response.put("data", result);
        
        return ResponseEntity.ok(response);
    }

    @GetMapping("/treatment-plans/medical-record/{medicalRecordId}")
    @Operation(summary = "获取治疗方案列表", description = "根据病历 ID 获取治疗方案列表")
    public ResponseEntity<Map<String, Object>> getTreatmentPlans(
            @PathVariable Long medicalRecordId) {
        
        List<HisTreatmentPlan> plans = treatmentService.getTreatmentPlans(medicalRecordId);
        
        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "查询成功");
        response.put("data", plans);
        
        return ResponseEntity.ok(response);
    }

    @PostMapping("/treatment-plans/{id}/execute")
    @Operation(summary = "执行治疗方案", description = "开始执行治疗方案")
    public ResponseEntity<Map<String, Object>> executeTreatmentPlan(
            @PathVariable Long id,
            @AuthenticationPrincipal MerchantUserDetails userDetails) {
        
        treatmentService.executeTreatmentPlan(id, userDetails.getUserId().longValue());
        
        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "执行成功");
        
        return ResponseEntity.ok(response);
    }

    @PostMapping("/treatment-plans/{id}/complete")
    @Operation(summary = "完成治疗方案", description = "完成治疗方案")
    public ResponseEntity<Map<String, Object>> completeTreatmentPlan(
            @PathVariable Long id,
            @AuthenticationPrincipal MerchantUserDetails userDetails) {
        
        treatmentService.completeTreatmentPlan(id, userDetails.getUserId().longValue());
        
        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "完成成功");
        
        return ResponseEntity.ok(response);
    }

    @PostMapping("/prescriptions")
    @Operation(summary = "创建处方", description = "创建新处方")
    public ResponseEntity<Map<String, Object>> createPrescription(
            @RequestBody HisPrescription prescription,
            @AuthenticationPrincipal MerchantUserDetails userDetails) {
        
        HisPrescription result = treatmentService.createPrescription(prescription, null, userDetails.getUserId().longValue());
        
        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "创建成功");
        response.put("data", result);
        
        return ResponseEntity.ok(response);
    }

    @GetMapping("/prescriptions/medical-record/{medicalRecordId}")
    @Operation(summary = "获取处方列表", description = "根据病历 ID 获取处方列表")
    public ResponseEntity<Map<String, Object>> getPrescriptions(
            @PathVariable Long medicalRecordId) {
        
        List<HisPrescription> prescriptions = treatmentService.getPrescriptions(medicalRecordId);
        
        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "查询成功");
        response.put("data", prescriptions);
        
        return ResponseEntity.ok(response);
    }

    @GetMapping("/prescriptions/{id}/items")
    @Operation(summary = "获取处方明细", description = "获取处方明细列表")
    public ResponseEntity<Map<String, Object>> getPrescriptionItems(
            @PathVariable Long id) {
        
        List<HisPrescriptionItem> items = treatmentService.getPrescriptionItems(id);
        
        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "查询成功");
        response.put("data", items);
        
        return ResponseEntity.ok(response);
    }

    @PostMapping("/prescriptions/{id}/review")
    @Operation(summary = "审核处方", description = "药师审核处方")
    public ResponseEntity<Map<String, Object>> reviewPrescription(
            @PathVariable Long id,
            @RequestParam String status,
            @RequestParam(required = false) String comment,
            @AuthenticationPrincipal MerchantUserDetails userDetails) {
        
        treatmentService.reviewPrescription(id, status, comment, userDetails.getUserId().longValue());
        
        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "审核成功");
        
        return ResponseEntity.ok(response);
    }

    @PostMapping("/prescriptions/{id}/dispense")
    @Operation(summary = "发药", description = "药房发药")
    public ResponseEntity<Map<String, Object>> dispensePrescription(
            @PathVariable Long id,
            @AuthenticationPrincipal MerchantUserDetails userDetails) {
        
        treatmentService.dispensePrescription(id, userDetails.getUserId().longValue());
        
        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "发药成功");
        
        return ResponseEntity.ok(response);
    }

    @GetMapping("/prescriptions/pending-review")
    @Operation(summary = "获取待审核处方", description = "获取待审核的处方列表")
    public ResponseEntity<Map<String, Object>> getPendingReviewPrescriptions(
            @AuthenticationPrincipal MerchantUserDetails userDetails) {
        
        List<HisPrescription> prescriptions = treatmentService.getPendingReviewPrescriptions(userDetails.getMerchantId().longValue());
        
        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "查询成功");
        response.put("data", prescriptions);
        
        return ResponseEntity.ok(response);
    }

    @PostMapping("/fees")
    @Operation(summary = "添加费用明细", description = "添加诊疗费用明细")
    public ResponseEntity<Map<String, Object>> addTreatmentFee(
            @RequestBody HisTreatmentFee fee,
            @AuthenticationPrincipal MerchantUserDetails userDetails) {
        
        HisTreatmentFee result = treatmentService.addTreatmentFee(fee, userDetails.getUserId().longValue());
        
        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "添加成功");
        response.put("data", result);
        
        return ResponseEntity.ok(response);
    }

    @GetMapping("/fees/medical-record/{medicalRecordId}")
    @Operation(summary = "获取费用列表", description = "根据病历 ID 获取费用列表")
    public ResponseEntity<Map<String, Object>> getTreatmentFees(
            @PathVariable Long medicalRecordId) {
        
        List<HisTreatmentFee> fees = treatmentService.getTreatmentFees(medicalRecordId);
        
        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "查询成功");
        response.put("data", fees);
        
        return ResponseEntity.ok(response);
    }

    @PostMapping("/fees/{id}/pay")
    @Operation(summary = "支付费用", description = "支付诊疗费用")
    public ResponseEntity<Map<String, Object>> payFee(
            @PathVariable Long id,
            @RequestParam String paymentMethod,
            @AuthenticationPrincipal MerchantUserDetails userDetails) {
        
        treatmentService.payFee(id, paymentMethod, userDetails.getUserId().longValue());
        
        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "支付成功");
        
        return ResponseEntity.ok(response);
    }

    @GetMapping("/fees/statistics/total")
    @Operation(summary = "统计总收入", description = "统计指定时间段内的总收入")
    public ResponseEntity<Map<String, Object>> sumTotalAmount(
            @RequestParam LocalDateTime startTime,
            @RequestParam LocalDateTime endTime,
            @AuthenticationPrincipal MerchantUserDetails userDetails) {
        
        BigDecimal total = treatmentService.sumTotalAmount(userDetails.getMerchantId().longValue(), startTime, endTime);
        
        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "查询成功");
        response.put("data", total);
        
        return ResponseEntity.ok(response);
    }

    @GetMapping("/fees/statistics/by-type")
    @Operation(summary = "按费用类型统计", description = "按费用类型统计收入")
    public ResponseEntity<Map<String, Object>> groupFeesByType(
            @AuthenticationPrincipal MerchantUserDetails userDetails) {
        
        List<HisTreatmentFee> fees = treatmentService.groupFeesByType(userDetails.getMerchantId().longValue());
        
        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "查询成功");
        response.put("data", fees);
        
        return ResponseEntity.ok(response);
    }

    // ==================== 诊疗管理模块新增 API 接口 ====================

    @PostMapping("/his/treatment-plans")
    @Operation(summary = "创建治疗方案（包含治疗记录）", description = "创建治疗方案并同时创建治疗记录和费用明细")
    public ResponseEntity<Map<String, Object>> createTreatmentPlanWithRecords(
            @RequestBody HisTreatmentPlanRequest request,
            @AuthenticationPrincipal MerchantUserDetails userDetails) {
        
        HisTreatmentPlanResponse response = treatmentService.createTreatmentPlanWithRecords(
            request, 
            userDetails.getUserId().longValue()
        );
        
        Map<String, Object> result = new HashMap<>();
        result.put("code", 200);
        result.put("message", "创建成功");
        result.put("data", response);
        
        return ResponseEntity.ok(result);
    }

    @PutMapping("/his/treatment-plans/{id}")
    @Operation(summary = "更新治疗方案（包含治疗记录）", description = "更新治疗方案并同时更新治疗记录")
    public ResponseEntity<Map<String, Object>> updateTreatmentPlanWithRecords(
            @PathVariable Long id,
            @RequestBody HisTreatmentPlanRequest request,
            @AuthenticationPrincipal MerchantUserDetails userDetails) {
        
        HisTreatmentPlanResponse response = treatmentService.updateTreatmentPlanWithRecords(
            id, 
            request, 
            userDetails.getUserId().longValue()
        );
        
        Map<String, Object> result = new HashMap<>();
        result.put("code", 200);
        result.put("message", "更新成功");
        result.put("data", response);
        
        return ResponseEntity.ok(result);
    }

    @GetMapping("/his/treatment-plans/{id}")
    @Operation(summary = "获取治疗方案详情", description = "获取治疗方案的详细信息，包括治疗记录和费用汇总")
    public ResponseEntity<Map<String, Object>> getTreatmentPlanDetail(
            @PathVariable Long id) {
        
        HisTreatmentPlanResponse response = treatmentService.getTreatmentPlanDetail(id);
        
        Map<String, Object> result = new HashMap<>();
        result.put("code", 200);
        result.put("message", "查询成功");
        result.put("data", response);
        
        return ResponseEntity.ok(result);
    }

    @GetMapping("/his/treatment-plans")
    @Operation(summary = "检索治疗方案列表", description = "根据条件检索治疗方案列表")
    public ResponseEntity<Map<String, Object>> searchTreatmentPlans(
            @RequestParam(required = false) Long medicalRecordId,
            @RequestParam(required = false) String executionStatus,
            @AuthenticationPrincipal MerchantUserDetails userDetails) {
        
        List<HisTreatmentPlanResponse> responses = treatmentService.searchTreatmentPlans(
            medicalRecordId, 
            executionStatus, 
            userDetails.getMerchantId().longValue()
        );
        
        Map<String, Object> result = new HashMap<>();
        result.put("code", 200);
        result.put("message", "查询成功");
        result.put("data", responses);
        
        return ResponseEntity.ok(result);
    }

    @PostMapping("/his/medical-fees/calculate")
    @Operation(summary = "计算诊疗费用", description = "根据费用项目计算诊疗费用，支持折扣和医保报销计算")
    public ResponseEntity<Map<String, Object>> calculateTreatmentFees(
            @RequestBody HisTreatmentFeeCalculateRequest request) {
        
        HisTreatmentFeeCalculateResponse response = treatmentService.calculateTreatmentFees(request);
        
        Map<String, Object> result = new HashMap<>();
        result.put("code", 200);
        result.put("message", "计算成功");
        result.put("data", response);
        
        return ResponseEntity.ok(result);
    }

    @PutMapping("/his/treatment-records/{id}/status")
    @Operation(summary = "更新治疗记录状态", description = "更新治疗记录的执行状态，支持状态流转验证")
    public ResponseEntity<Map<String, Object>> updateTreatmentRecordStatus(
            @PathVariable Long id,
            @RequestBody HisTreatmentRecordStatusUpdateRequest request,
            @AuthenticationPrincipal MerchantUserDetails userDetails) {
        
        HisTreatmentRecord record = treatmentService.updateTreatmentRecordStatus(
            id, 
            request, 
            userDetails.getUserId().longValue()
        );
        
        Map<String, Object> result = new HashMap<>();
        result.put("code", 200);
        result.put("message", "更新成功");
        result.put("data", record);
        
        return ResponseEntity.ok(result);
    }

    @GetMapping("/his/treatment-records/plan/{planId}")
    @Operation(summary = "获取治疗记录列表", description = "根据治疗方案 ID 获取治疗记录列表")
    public ResponseEntity<Map<String, Object>> getTreatmentRecordsByPlanId(
            @PathVariable Long planId) {
        
        List<HisTreatmentRecord> records = treatmentService.getTreatmentRecordsByPlanId(planId);
        
        Map<String, Object> result = new HashMap<>();
        result.put("code", 200);
        result.put("message", "查询成功");
        result.put("data", records);
        
        return ResponseEntity.ok(result);
    }

    @GetMapping("/his/fee-summary/{medicalRecordId}")
    @Operation(summary = "获取费用汇总信息", description = "获取病历的费用汇总信息，包括总金额、已支付、未支付等")
    public ResponseEntity<Map<String, Object>> getFeeSummary(
            @PathVariable Long medicalRecordId) {
        
        Map<String, Object> summary = treatmentService.getFeeSummary(medicalRecordId);
        
        Map<String, Object> result = new HashMap<>();
        result.put("code", 200);
        result.put("message", "查询成功");
        result.put("data", summary);
        
        return ResponseEntity.ok(result);
    }
}
