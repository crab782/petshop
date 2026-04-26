package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.*;
import com.petshop.service.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/merchant")
@Tag(name = "商家端医疗服务", description = "商家端医疗相关API接口")
public class MerchantMedicalApiController {

    @Autowired
    private MedicalRecordService medicalRecordService;

    @Autowired
    private MedicalRecordAttachmentService medicalRecordAttachmentService;

    @Autowired
    private MedicalRecordTemplateService medicalRecordTemplateService;

    @Autowired
    private PrescriptionService prescriptionService;

    @Autowired
    private ExaminationService examinationService;

    @Autowired
    private ReferralService referralService;

    @Autowired
    private TreatmentOrderService treatmentOrderService;

    @Autowired
    private HospitalizationService hospitalizationService;

    @Autowired
    private OperatingRoomScheduleService operatingRoomScheduleService;

    // ==================== 病历管理 API ====================

    @GetMapping("/medical-records")
    @Operation(summary = "获取病历列表（分页、可筛选）")
    public ResponseEntity<ApiResponse<Map<String, Object>>> listMedicalRecords(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize,
            @RequestParam(required = false) Integer petId,
            @RequestParam(required = false) Integer departmentId,
            @RequestParam(required = false) String status) {
        try {
            com.baomidou.mybatisplus.extension.plugins.pagination.Page<MedicalRecord> pageRequest =
                    new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(page, pageSize);
            if (petId != null) {
                com.baomidou.mybatisplus.core.metadata.IPage<MedicalRecord> result =
                        medicalRecordService.getByPetId(petId, pageRequest);
                Map<String, Object> response = buildPageResponse(result);
                return ResponseEntity.ok(ApiResponse.success(response));
            }
            Map<String, Object> response = new HashMap<>();
            response.put("list", List.of());
            response.put("total", 0);
            response.put("page", page);
            response.put("pageSize", pageSize);
            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取病历列表失败：" + e.getMessage()));
        }
    }

    @GetMapping("/medical-records/{id}")
    @Operation(summary = "获取病历详情（含附件）")
    public ResponseEntity<ApiResponse<MedicalRecord>> getMedicalRecordDetail(@PathVariable Integer id) {
        try {
            MedicalRecord record = medicalRecordService.getById(id);
            if (record == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "病历不存在"));
            }
            List<MedicalRecordAttachment> attachments = medicalRecordAttachmentService.getByRecordId(id);
            record.setAttachments(attachments);
            return ResponseEntity.ok(ApiResponse.success(record));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取病历详情失败：" + e.getMessage()));
        }
    }

    @PostMapping("/medical-records")
    @Operation(summary = "创建病历")
    public ResponseEntity<ApiResponse<MedicalRecord>> createMedicalRecord(@RequestBody MedicalRecord record) {
        try {
            if (record.getPetId() == null) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "宠物ID不能为空"));
            }
            if (record.getDoctorId() == null) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "医生ID不能为空"));
            }
            MedicalRecord created = medicalRecordService.create(record);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("病历创建成功", created));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "创建病历失败：" + e.getMessage()));
        }
    }

    @PutMapping("/medical-records/{id}")
    @Operation(summary = "更新病历")
    public ResponseEntity<ApiResponse<MedicalRecord>> updateMedicalRecord(
            @PathVariable Integer id,
            @RequestBody MedicalRecord record) {
        try {
            MedicalRecord existing = medicalRecordService.getById(id);
            if (existing == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "病历不存在"));
            }
            record.setId(id);
            record.setCreatedAt(existing.getCreatedAt());
            MedicalRecord updated = medicalRecordService.update(record);
            return ResponseEntity.ok(ApiResponse.success("病历更新成功", updated));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新病历失败：" + e.getMessage()));
        }
    }

    @DeleteMapping("/medical-records/{id}")
    @Operation(summary = "删除病历")
    public ResponseEntity<ApiResponse<Void>> deleteMedicalRecord(@PathVariable Integer id) {
        try {
            MedicalRecord record = medicalRecordService.getById(id);
            if (record == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "病历不存在"));
            }
            medicalRecordService.delete(id);
            return ResponseEntity.ok(ApiResponse.success("病历删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "删除病历失败：" + e.getMessage()));
        }
    }

    @PutMapping("/medical-records/{id}/soap-notes")
    @Operation(summary = "更新SOAP笔记")
    public ResponseEntity<ApiResponse<MedicalRecord>> updateSoapNotes(
            @PathVariable Integer id,
            @RequestBody Map<String, String> request) {
        try {
            String soapNotes = request.get("soapNotes");
            if (soapNotes == null || soapNotes.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "SOAP笔记不能为空"));
            }
            MedicalRecord updated = medicalRecordService.updateSoapNotes(id, soapNotes);
            return ResponseEntity.ok(ApiResponse.success("SOAP笔记更新成功", updated));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新SOAP笔记失败：" + e.getMessage()));
        }
    }

    @PutMapping("/medical-records/{id}/complete")
    @Operation(summary = "完成病历")
    public ResponseEntity<ApiResponse<MedicalRecord>> completeMedicalRecord(@PathVariable Integer id) {
        try {
            MedicalRecord record = medicalRecordService.getById(id);
            if (record == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "病历不存在"));
            }
            MedicalRecord completed = medicalRecordService.complete(id);
            return ResponseEntity.ok(ApiResponse.success("病历已完成", completed));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "完成病历失败：" + e.getMessage()));
        }
    }

    @PutMapping("/medical-records/{id}/archive")
    @Operation(summary = "归档病历")
    public ResponseEntity<ApiResponse<MedicalRecord>> archiveMedicalRecord(@PathVariable Integer id) {
        try {
            MedicalRecord record = medicalRecordService.getById(id);
            if (record == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "病历不存在"));
            }
            MedicalRecord archived = medicalRecordService.archive(id);
            return ResponseEntity.ok(ApiResponse.success("病历已归档", archived));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "归档病历失败：" + e.getMessage()));
        }
    }

    @GetMapping("/medical-records/by-pet/{petId}")
    @Operation(summary = "根据宠物获取病历")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMedicalRecordsByPet(
            @PathVariable Integer petId,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize) {
        try {
            com.baomidou.mybatisplus.extension.plugins.pagination.Page<MedicalRecord> pageRequest =
                    new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(page, pageSize);
            com.baomidou.mybatisplus.core.metadata.IPage<MedicalRecord> result =
                    medicalRecordService.getByPetId(petId, pageRequest);
            Map<String, Object> response = buildPageResponse(result);
            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取宠物病历失败：" + e.getMessage()));
        }
    }

    @PostMapping("/medical-records/from-template")
    @Operation(summary = "从模板创建病历")
    public ResponseEntity<ApiResponse<MedicalRecord>> createMedicalRecordFromTemplate(
            @RequestBody Map<String, Integer> request) {
        try {
            Integer templateId = request.get("templateId");
            Integer appointmentId = request.get("appointmentId");
            Integer petId = request.get("petId");
            Integer doctorId = request.get("doctorId");
            if (templateId == null || petId == null || doctorId == null) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "模板ID、宠物ID和医生ID不能为空"));
            }
            MedicalRecord created = medicalRecordService.createFromTemplate(
                    templateId, appointmentId, petId, doctorId);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("从模板创建病历成功", created));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "从模板创建病历失败：" + e.getMessage()));
        }
    }

    @PostMapping("/medical-records/{id}/attachments")
    @Operation(summary = "上传病历附件")
    public ResponseEntity<ApiResponse<MedicalRecordAttachment>> uploadAttachment(
            @PathVariable Integer id,
            @RequestBody Map<String, String> request) {
        try {
            MedicalRecord record = medicalRecordService.getById(id);
            if (record == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "病历不存在"));
            }
            String fileUrl = request.get("fileUrl");
            String fileType = request.get("fileType");
            String description = request.get("description");
            if (fileUrl == null || fileUrl.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "文件URL不能为空"));
            }
            MedicalRecordAttachment attachment = medicalRecordService.addAttachment(
                    id, fileUrl, fileType, description);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("附件上传成功", attachment));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "上传附件失败：" + e.getMessage()));
        }
    }

    @DeleteMapping("/medical-records/{id}/attachments/{attachmentId}")
    @Operation(summary = "删除病历附件")
    public ResponseEntity<ApiResponse<Void>> deleteAttachment(
            @PathVariable Integer id,
            @PathVariable Integer attachmentId) {
        try {
            MedicalRecordAttachment attachment = medicalRecordAttachmentService.getById(attachmentId);
            if (attachment == null || !attachment.getRecordId().equals(id)) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "附件不存在"));
            }
            medicalRecordService.deleteAttachment(attachmentId);
            return ResponseEntity.ok(ApiResponse.success("附件删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "删除附件失败：" + e.getMessage()));
        }
    }

    // ==================== 处方管理 API ====================

    @GetMapping("/prescriptions")
    @Operation(summary = "获取处方列表")
    public ResponseEntity<ApiResponse<Map<String, Object>>> listPrescriptions(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize,
            @RequestParam(required = false) String status) {
        try {
            Map<String, Object> result;
            if (status != null && !status.isEmpty()) {
                result = new HashMap<>();
                com.baomidou.mybatisplus.extension.plugins.pagination.Page<Prescription> pageResult =
                        prescriptionService.searchByStatus(status, page, pageSize);
                result.put("list", pageResult.getRecords());
                result.put("total", pageResult.getTotal());
                result.put("page", pageResult.getCurrent());
                result.put("pageSize", pageResult.getSize());
            } else {
                result = new HashMap<>();
                com.baomidou.mybatisplus.extension.plugins.pagination.Page<Prescription> pageResult =
                        prescriptionService.findAll(page, pageSize);
                result.put("list", pageResult.getRecords());
                result.put("total", pageResult.getTotal());
                result.put("page", pageResult.getCurrent());
                result.put("pageSize", pageResult.getSize());
            }
            return ResponseEntity.ok(ApiResponse.success(result));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取处方列表失败：" + e.getMessage()));
        }
    }

    @GetMapping("/prescriptions/{id}")
    @Operation(summary = "获取处方详情（含明细）")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getPrescriptionDetail(@PathVariable Integer id) {
        try {
            Prescription prescription = prescriptionService.findById(id);
            if (prescription == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "处方不存在"));
            }
            Map<String, Object> detail = prescriptionService.getPrescriptionDetail(id);
            detail.put("prescription", prescription);
            return ResponseEntity.ok(ApiResponse.success(detail));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取处方详情失败：" + e.getMessage()));
        }
    }

    @PostMapping("/prescriptions")
    @Operation(summary = "创建处方（含明细）")
    public ResponseEntity<ApiResponse<Prescription>> createPrescription(
            @RequestBody Map<String, Object> request) {
        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> prescriptionData = (Map<String, Object>) request.get("prescription");
            @SuppressWarnings("unchecked")
            List<PrescriptionItem> items = (List<PrescriptionItem>) request.get("items");

            Prescription prescription = new Prescription();
            if (prescriptionData.get("medicalRecordId") != null) {
                prescription.setMedicalRecordId((Integer) prescriptionData.get("medicalRecordId"));
            }
            if (prescriptionData.get("doctorId") != null) {
                prescription.setDoctorId((Integer) prescriptionData.get("doctorId"));
            }
            if (prescriptionData.get("status") != null) {
                prescription.setStatus((String) prescriptionData.get("status"));
            }

            Prescription created;
            if (items != null && !items.isEmpty()) {
                created = prescriptionService.createWithItems(prescription, items);
            } else {
                created = prescriptionService.create(prescription);
            }
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("处方创建成功", created));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "创建处方失败：" + e.getMessage()));
        }
    }

    @PutMapping("/prescriptions/{id}")
    @Operation(summary = "更新处方")
    public ResponseEntity<ApiResponse<Prescription>> updatePrescription(
            @PathVariable Integer id,
            @RequestBody Prescription prescription) {
        try {
            Prescription existing = prescriptionService.findById(id);
            if (existing == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "处方不存在"));
            }
            prescription.setId(id);
            prescription.setCreatedAt(existing.getCreatedAt());
            Prescription updated = prescriptionService.update(prescription);
            return ResponseEntity.ok(ApiResponse.success("处方更新成功", updated));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新处方失败：" + e.getMessage()));
        }
    }

    @PutMapping("/prescriptions/{id}/approve")
    @Operation(summary = "审核通过处方")
    public ResponseEntity<ApiResponse<Prescription>> approvePrescription(@PathVariable Integer id) {
        try {
            Prescription prescription = prescriptionService.findById(id);
            if (prescription == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "处方不存在"));
            }
            Prescription approved = prescriptionService.approvePrescription(id);
            return ResponseEntity.ok(ApiResponse.success("处方审核通过", approved));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "审核处方失败：" + e.getMessage()));
        }
    }

    @PutMapping("/prescriptions/{id}/complete")
    @Operation(summary = "完成处方")
    public ResponseEntity<ApiResponse<Prescription>> completePrescription(@PathVariable Integer id) {
        try {
            Prescription prescription = prescriptionService.findById(id);
            if (prescription == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "处方不存在"));
            }
            Prescription completed = prescriptionService.completePrescription(id);
            return ResponseEntity.ok(ApiResponse.success("处方已完成", completed));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "完成处方失败：" + e.getMessage()));
        }
    }

    @GetMapping("/prescriptions/by-record/{recordId}")
    @Operation(summary = "根据病历获取处方")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getPrescriptionsByRecord(
            @PathVariable Integer recordId,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize) {
        try {
            Map<String, Object> result = prescriptionService.getPrescriptionsByMedicalRecord(
                    recordId, page, pageSize);
            return ResponseEntity.ok(ApiResponse.success(result));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取病历处方失败：" + e.getMessage()));
        }
    }

    // ==================== 检查管理 API ====================

    @GetMapping("/examinations")
    @Operation(summary = "获取检查列表")
    public ResponseEntity<ApiResponse<Map<String, Object>>> listExaminations(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String examinationType) {
        try {
            com.baomidou.mybatisplus.extension.plugins.pagination.Page<Examination> pageResult;
            if (status != null && !status.isEmpty()) {
                pageResult = examinationService.searchByStatus(status, page, pageSize);
            } else if (examinationType != null && !examinationType.isEmpty()) {
                pageResult = examinationService.searchByType(examinationType, page, pageSize);
            } else {
                pageResult = examinationService.findAll(page, pageSize);
            }
            Map<String, Object> response = new HashMap<>();
            response.put("list", pageResult.getRecords());
            response.put("total", pageResult.getTotal());
            response.put("page", pageResult.getCurrent());
            response.put("pageSize", pageResult.getSize());
            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取检查列表失败：" + e.getMessage()));
        }
    }

    @GetMapping("/examinations/{id}")
    @Operation(summary = "获取检查详情")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getExaminationDetail(@PathVariable Integer id) {
        try {
            Examination examination = examinationService.findById(id);
            if (examination == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "检查不存在"));
            }
            Map<String, Object> detail = examinationService.getExaminationDetail(id);
            detail.put("examination", examination);
            return ResponseEntity.ok(ApiResponse.success(detail));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取检查详情失败：" + e.getMessage()));
        }
    }

    @PostMapping("/examinations")
    @Operation(summary = "创建检查")
    public ResponseEntity<ApiResponse<Examination>> createExamination(@RequestBody Examination examination) {
        try {
            if (examination.getMedicalRecordId() == null) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "病历ID不能为空"));
            }
            Examination created = examinationService.create(examination);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("检查创建成功", created));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "创建检查失败：" + e.getMessage()));
        }
    }

    @PutMapping("/examinations/{id}")
    @Operation(summary = "更新检查")
    public ResponseEntity<ApiResponse<Examination>> updateExamination(
            @PathVariable Integer id,
            @RequestBody Examination examination) {
        try {
            Examination existing = examinationService.findById(id);
            if (existing == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "检查不存在"));
            }
            examination.setId(id);
            examination.setCreatedAt(existing.getCreatedAt());
            Examination updated = examinationService.update(examination);
            return ResponseEntity.ok(ApiResponse.success("检查更新成功", updated));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新检查失败：" + e.getMessage()));
        }
    }

    @PutMapping("/examinations/{id}/complete")
    @Operation(summary = "完成检查")
    public ResponseEntity<ApiResponse<Examination>> completeExamination(
            @PathVariable Integer id,
            @RequestBody Map<String, String> request) {
        try {
            Examination examination = examinationService.findById(id);
            if (examination == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "检查不存在"));
            }
            String result = request.get("result");
            if (result == null || result.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "检查结果不能为空"));
            }
            Examination completed = examinationService.completeExamination(id, result);
            return ResponseEntity.ok(ApiResponse.success("检查已完成", completed));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "完成检查失败：" + e.getMessage()));
        }
    }

    @PutMapping("/examinations/{id}/report")
    @Operation(summary = "上传检查报告")
    public ResponseEntity<ApiResponse<Examination>> uploadExaminationReport(
            @PathVariable Integer id,
            @RequestBody Map<String, String> request) {
        try {
            Examination examination = examinationService.findById(id);
            if (examination == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "检查不存在"));
            }
            String reportUrl = request.get("reportUrl");
            if (reportUrl == null || reportUrl.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "报告URL不能为空"));
            }
            examination.setReportUrl(reportUrl);
            examination.setDoctorNotes(request.get("doctorNotes"));
            Examination updated = examinationService.update(examination);
            return ResponseEntity.ok(ApiResponse.success("报告上传成功", updated));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "上传报告失败：" + e.getMessage()));
        }
    }

    @GetMapping("/examinations/by-record/{recordId}")
    @Operation(summary = "根据病历获取检查")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getExaminationsByRecord(
            @PathVariable Integer recordId,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize) {
        try {
            Map<String, Object> result = examinationService.getExaminationsByMedicalRecord(
                    recordId, page, pageSize);
            return ResponseEntity.ok(ApiResponse.success(result));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取病历检查失败：" + e.getMessage()));
        }
    }

    // ==================== 转诊管理 API ====================

    @GetMapping("/referrals")
    @Operation(summary = "获取转诊列表")
    public ResponseEntity<ApiResponse<Map<String, Object>>> listReferrals(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize,
            @RequestParam(required = false) String status) {
        try {
            com.baomidou.mybatisplus.extension.plugins.pagination.Page<Referral> pageResult;
            if (status != null && !status.isEmpty()) {
                pageResult = referralService.searchByStatus(status, page, pageSize);
            } else {
                pageResult = referralService.findAll(page, pageSize);
            }
            Map<String, Object> response = new HashMap<>();
            response.put("list", pageResult.getRecords());
            response.put("total", pageResult.getTotal());
            response.put("page", pageResult.getCurrent());
            response.put("pageSize", pageResult.getSize());
            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取转诊列表失败：" + e.getMessage()));
        }
    }

    @PostMapping("/referrals")
    @Operation(summary = "创建转诊")
    public ResponseEntity<ApiResponse<Referral>> createReferral(@RequestBody Referral referral) {
        try {
            if (referral.getMedicalRecordId() == null) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "病历ID不能为空"));
            }
            if (referral.getFromDepartmentId() == null || referral.getToDepartmentId() == null) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "转出科室和接收科室不能为空"));
            }
            Referral created = referralService.create(referral);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("转诊创建成功", created));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "创建转诊失败：" + e.getMessage()));
        }
    }

    @PutMapping("/referrals/{id}/accept")
    @Operation(summary = "接受转诊")
    public ResponseEntity<ApiResponse<Referral>> acceptReferral(@PathVariable Integer id) {
        try {
            Referral referral = referralService.findById(id);
            if (referral == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "转诊不存在"));
            }
            Referral accepted = referralService.acceptReferral(id);
            return ResponseEntity.ok(ApiResponse.success("已接受转诊", accepted));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "接受转诊失败：" + e.getMessage()));
        }
    }

    @PutMapping("/referrals/{id}/reject")
    @Operation(summary = "拒绝转诊")
    public ResponseEntity<ApiResponse<Referral>> rejectReferral(
            @PathVariable Integer id,
            @RequestBody Map<String, String> request) {
        try {
            Referral referral = referralService.findById(id);
            if (referral == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "转诊不存在"));
            }
            String reason = request.get("reason");
            Referral rejected = referralService.rejectReferral(id, reason);
            return ResponseEntity.ok(ApiResponse.success("已拒绝转诊", rejected));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "拒绝转诊失败：" + e.getMessage()));
        }
    }

    @PutMapping("/referrals/{id}/complete")
    @Operation(summary = "完成转诊")
    public ResponseEntity<ApiResponse<Referral>> completeReferral(@PathVariable Integer id) {
        try {
            Referral referral = referralService.findById(id);
            if (referral == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "转诊不存在"));
            }
            Referral completed = referralService.completeReferral(id);
            return ResponseEntity.ok(ApiResponse.success("转诊已完成", completed));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "完成转诊失败：" + e.getMessage()));
        }
    }

    // ==================== 治疗订单管理 API ====================

    @GetMapping("/treatment-orders")
    @Operation(summary = "获取治疗订单列表")
    public ResponseEntity<ApiResponse<Map<String, Object>>> listTreatmentOrders(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize,
            @RequestParam(required = false) Integer medicalRecordId,
            @RequestParam(required = false) Integer petId,
            @RequestParam(required = false) String status) {
        try {
            com.baomidou.mybatisplus.core.metadata.IPage<TreatmentOrder> pageResult;
            if (medicalRecordId != null) {
                pageResult = treatmentOrderService.findByMedicalRecordId(medicalRecordId, page, pageSize);
            } else if (petId != null) {
                pageResult = treatmentOrderService.findByPetId(petId, page, pageSize);
            } else if (status != null && !status.isEmpty()) {
                pageResult = treatmentOrderService.findByStatus(status, page, pageSize);
            } else {
                pageResult = treatmentOrderService.findAll(page, pageSize);
            }
            Map<String, Object> response = new HashMap<>();
            response.put("list", pageResult.getRecords());
            response.put("total", pageResult.getTotal());
            response.put("page", pageResult.getCurrent());
            response.put("pageSize", pageResult.getSize());
            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取治疗订单列表失败：" + e.getMessage()));
        }
    }

    @PostMapping("/treatment-orders")
    @Operation(summary = "创建治疗订单")
    public ResponseEntity<ApiResponse<TreatmentOrder>> createTreatmentOrder(
            @RequestBody TreatmentOrder treatmentOrder) {
        try {
            if (treatmentOrder.getMedicalRecordId() == null) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "病历ID不能为空"));
            }
            TreatmentOrder created = treatmentOrderService.createTreatmentOrder(treatmentOrder);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("治疗订单创建成功", created));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "创建治疗订单失败：" + e.getMessage()));
        }
    }

    @PutMapping("/treatment-orders/{id}/status")
    @Operation(summary = "更新治疗订单状态")
    public ResponseEntity<ApiResponse<TreatmentOrder>> updateTreatmentOrderStatus(
            @PathVariable Integer id,
            @RequestBody Map<String, String> request) {
        try {
            TreatmentOrder order = treatmentOrderService.findById(id);
            if (order == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "治疗订单不存在"));
            }
            String status = request.get("status");
            if (status == null || status.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "状态不能为空"));
            }
            TreatmentOrder updated = treatmentOrderService.updateStatus(id, status);
            return ResponseEntity.ok(ApiResponse.success("治疗订单状态更新成功", updated));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新治疗订单状态失败：" + e.getMessage()));
        }
    }

    @GetMapping("/treatment-orders/by-record/{recordId}")
    @Operation(summary = "根据病历获取治疗订单")
    public ResponseEntity<ApiResponse<List<TreatmentOrder>>> getTreatmentOrdersByRecord(
            @PathVariable Integer recordId) {
        try {
            List<TreatmentOrder> orders = treatmentOrderService.findByMedicalRecordId(recordId);
            return ResponseEntity.ok(ApiResponse.success(orders));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取病历治疗订单失败：" + e.getMessage()));
        }
    }

    @GetMapping("/treatment-orders/estimate")
    @Operation(summary = "估算费用")
    public ResponseEntity<ApiResponse<Map<String, Object>>> estimateCost(
            @RequestParam(required = false) Integer medicalRecordId,
            @RequestParam(required = false) Integer serviceId) {
        try {
            Map<String, Object> result;
            if (medicalRecordId != null) {
                result = treatmentOrderService.getCostEstimation(medicalRecordId);
            } else if (serviceId != null) {
                BigDecimal amount = treatmentOrderService.calculateEstimatedAmount(serviceId);
                result = new HashMap<>();
                result.put("serviceId", serviceId);
                result.put("estimatedAmount", amount);
            } else {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "病历ID或服务ID至少提供一个"));
            }
            return ResponseEntity.ok(ApiResponse.success(result));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "估算费用失败：" + e.getMessage()));
        }
    }

    // ==================== 住院管理 API ====================

    @GetMapping("/hospitalizations")
    @Operation(summary = "获取住院列表")
    public ResponseEntity<ApiResponse<Map<String, Object>>> listHospitalizations(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Integer petId) {
        try {
            com.baomidou.mybatisplus.core.metadata.IPage<Hospitalization> pageResult;
            if (status != null && !status.isEmpty()) {
                pageResult = hospitalizationService.findByStatus(status, page, pageSize);
            } else if (petId != null) {
                pageResult = hospitalizationService.findByPetId(petId, page, pageSize);
            } else {
                pageResult = hospitalizationService.findAll(page, pageSize);
            }
            Map<String, Object> response = new HashMap<>();
            response.put("list", pageResult.getRecords());
            response.put("total", pageResult.getTotal());
            response.put("page", pageResult.getCurrent());
            response.put("pageSize", pageResult.getSize());
            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取住院列表失败：" + e.getMessage()));
        }
    }

    @PostMapping("/hospitalizations")
    @Operation(summary = "办理入院")
    public ResponseEntity<ApiResponse<Hospitalization>> admitPet(
            @RequestBody Map<String, Object> request) {
        try {
            Integer petId = (Integer) request.get("petId");
            Integer medicalRecordId = (Integer) request.get("medicalRecordId");
            String bedNumber = (String) request.get("bedNumber");
            Object dailyFeeObj = request.get("dailyFee");
            BigDecimal dailyFee = dailyFeeObj != null ? new BigDecimal(dailyFeeObj.toString()) : null;
            String careNotes = (String) request.get("careNotes");

            if (petId == null || bedNumber == null) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "宠物ID和床位号不能为空"));
            }
            Hospitalization created = hospitalizationService.admitPet(
                    petId, medicalRecordId, bedNumber, dailyFee, careNotes);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("入院办理成功", created));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "办理入院失败：" + e.getMessage()));
        }
    }

    @PutMapping("/hospitalizations/{id}/discharge")
    @Operation(summary = "办理出院")
    public ResponseEntity<ApiResponse<Hospitalization>> dischargePet(
            @PathVariable Integer id,
            @RequestBody Map<String, String> request) {
        try {
            Hospitalization hospitalization = hospitalizationService.findById(id);
            if (hospitalization == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "住院记录不存在"));
            }
            String dischargeDateStr = request.get("dischargeDate");
            LocalDate dischargeDate = dischargeDateStr != null ?
                    LocalDate.parse(dischargeDateStr) : LocalDate.now();
            Hospitalization discharged = hospitalizationService.dischargePet(id, dischargeDate);
            return ResponseEntity.ok(ApiResponse.success("出院办理成功", discharged));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "办理出院失败：" + e.getMessage()));
        }
    }

    @PutMapping("/hospitalizations/{id}/cancel")
    @Operation(summary = "取消住院")
    public ResponseEntity<ApiResponse<Hospitalization>> cancelHospitalization(
            @PathVariable Integer id,
            @RequestBody Map<String, String> request) {
        try {
            Hospitalization hospitalization = hospitalizationService.findById(id);
            if (hospitalization == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "住院记录不存在"));
            }
            String reason = request.get("reason");
            Hospitalization cancelled = hospitalizationService.cancelHospitalization(id, reason);
            return ResponseEntity.ok(ApiResponse.success("住院已取消", cancelled));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "取消住院失败：" + e.getMessage()));
        }
    }

    @GetMapping("/hospitalizations/beds")
    @Operation(summary = "查看床位可用性")
    public ResponseEntity<ApiResponse<Map<String, Object>>> checkBedAvailability() {
        try {
            Map<String, Object> result = hospitalizationService.checkBedAvailability();
            return ResponseEntity.ok(ApiResponse.success(result));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "查看床位可用性失败：" + e.getMessage()));
        }
    }

    @GetMapping("/hospitalizations/{id}/fees")
    @Operation(summary = "计算住院费用")
    public ResponseEntity<ApiResponse<Map<String, Object>>> calculateHospitalizationFees(
            @PathVariable Integer id) {
        try {
            Hospitalization hospitalization = hospitalizationService.findById(id);
            if (hospitalization == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "住院记录不存在"));
            }
            BigDecimal totalFees = hospitalizationService.calculateTotalFees(id);
            Map<String, Object> result = new HashMap<>();
            result.put("hospitalizationId", id);
            result.put("totalFees", totalFees);
            result.put("dailyFee", hospitalization.getDailyFee());
            result.put("admissionDate", hospitalization.getAdmissionDate());
            result.put("dischargeDate", hospitalization.getDischargeDate());
            return ResponseEntity.ok(ApiResponse.success(result));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "计算住院费用失败：" + e.getMessage()));
        }
    }

    // ==================== 手术室排班 API ====================

    @GetMapping("/operating-room")
    @Operation(summary = "获取手术室排班列表")
    public ResponseEntity<ApiResponse<Map<String, Object>>> listOperatingRoomSchedules(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate date,
            @RequestParam(required = false) String roomNumber) {
        try {
            com.baomidou.mybatisplus.core.metadata.IPage<OperatingRoomSchedule> pageResult;
            if (date != null) {
                pageResult = operatingRoomScheduleService.findByDate(date, page, pageSize);
            } else if (status != null && !status.isEmpty()) {
                pageResult = operatingRoomScheduleService.findByStatus(status, page, pageSize);
            } else {
                pageResult = operatingRoomScheduleService.findAll(page, pageSize);
            }
            Map<String, Object> response = new HashMap<>();
            response.put("list", pageResult.getRecords());
            response.put("total", pageResult.getTotal());
            response.put("page", pageResult.getCurrent());
            response.put("pageSize", pageResult.getSize());
            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取手术室排班列表失败：" + e.getMessage()));
        }
    }

    @PostMapping("/operating-room")
    @Operation(summary = "安排手术")
    public ResponseEntity<ApiResponse<OperatingRoomSchedule>> scheduleSurgery(
            @RequestBody Map<String, Object> request) {
        try {
            Integer medicalRecordId = (Integer) request.get("medicalRecordId");
            String roomNumber = (String) request.get("roomNumber");
            String scheduledDateStr = (String) request.get("scheduledDate");
            String startTimeStr = (String) request.get("startTime");
            String endTimeStr = (String) request.get("endTime");
            Integer surgeonId = (Integer) request.get("surgeonId");
            String notes = (String) request.get("notes");

            if (medicalRecordId == null || roomNumber == null ||
                    scheduledDateStr == null || startTimeStr == null ||
                    endTimeStr == null || surgeonId == null) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "必要参数不能为空"));
            }
            LocalDate scheduledDate = LocalDate.parse(scheduledDateStr);
            LocalTime startTime = LocalTime.parse(startTimeStr);
            LocalTime endTime = LocalTime.parse(endTimeStr);

            OperatingRoomSchedule created = operatingRoomScheduleService.scheduleSurgery(
                    medicalRecordId, roomNumber, scheduledDate, startTime, endTime, surgeonId, notes);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("手术安排成功", created));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "安排手术失败：" + e.getMessage()));
        }
    }

    @PutMapping("/operating-room/{id}/cancel")
    @Operation(summary = "取消手术")
    public ResponseEntity<ApiResponse<OperatingRoomSchedule>> cancelSurgery(
            @PathVariable Integer id,
            @RequestBody Map<String, String> request) {
        try {
            OperatingRoomSchedule schedule = operatingRoomScheduleService.findById(id);
            if (schedule == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "手术排班不存在"));
            }
            String reason = request.get("reason");
            OperatingRoomSchedule cancelled = operatingRoomScheduleService.cancelSurgery(id, reason);
            return ResponseEntity.ok(ApiResponse.success("手术已取消", cancelled));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "取消手术失败：" + e.getMessage()));
        }
    }

    @PutMapping("/operating-room/{id}/complete")
    @Operation(summary = "完成手术")
    public ResponseEntity<ApiResponse<OperatingRoomSchedule>> completeSurgery(@PathVariable Integer id) {
        try {
            OperatingRoomSchedule schedule = operatingRoomScheduleService.findById(id);
            if (schedule == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "手术排班不存在"));
            }
            OperatingRoomSchedule completed = operatingRoomScheduleService.completeSurgery(id);
            return ResponseEntity.ok(ApiResponse.success("手术已完成", completed));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "完成手术失败：" + e.getMessage()));
        }
    }

    @GetMapping("/operating-room/availability")
    @Operation(summary = "查看手术室可用性")
    public ResponseEntity<ApiResponse<Map<String, Object>>> checkRoomAvailability(
            @RequestParam(required = false) String roomNumber,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate date) {
        try {
            if (roomNumber == null || date == null) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "手术室编号和日期不能为空"));
            }
            Map<String, Object> result = operatingRoomScheduleService.checkRoomAvailability(
                    roomNumber, date);
            return ResponseEntity.ok(ApiResponse.success(result));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "查看手术室可用性失败：" + e.getMessage()));
        }
    }

    private Map<String, Object> buildPageResponse(com.baomidou.mybatisplus.core.metadata.IPage<?> pageResult) {
        Map<String, Object> response = new HashMap<>();
        response.put("list", pageResult.getRecords());
        response.put("total", pageResult.getTotal());
        response.put("page", pageResult.getCurrent());
        response.put("pageSize", pageResult.getSize());
        response.put("pages", pageResult.getPages());
        return response;
    }
}
