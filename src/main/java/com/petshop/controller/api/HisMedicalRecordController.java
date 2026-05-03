package com.petshop.controller.api;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.his.*;
import com.petshop.entity.his.HisMedicalRecord;
import com.petshop.entity.his.HisMedicalRecordAttachment;
import com.petshop.entity.his.HisMedicalRecordDetail;
import com.petshop.entity.his.HisMedicalRecordPermission;
import com.petshop.exception.BusinessException;
import com.petshop.security.model.MerchantUserDetails;
import com.petshop.service.his.HisMedicalRecordService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * HIS 病历管理 API 控制器
 */
@Tag(name = "HIS 病历管理", description = "病历创建、编辑、归档、检索、权限管理等接口")
@RestController
@RequestMapping("/api/merchant/medical-records")
@RequiredArgsConstructor
public class HisMedicalRecordController {

    private final HisMedicalRecordService medicalRecordService;

    @PostMapping
    @Operation(summary = "创建病历", description = "创建新的电子病历")
    public ResponseEntity<Map<String, Object>> createMedicalRecord(
            @RequestBody HisMedicalRecordCreateRequest request,
            @AuthenticationPrincipal MerchantUserDetails userDetails) {
        
        HisMedicalRecord record = medicalRecordService.createMedicalRecord(
            request, userDetails.getMerchantId().longValue(), userDetails.getUserId().longValue());
        
        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "创建成功");
        response.put("data", record);
        
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    @Operation(summary = "更新病历", description = "更新病历信息")
    public ResponseEntity<Map<String, Object>> updateMedicalRecord(
            @PathVariable Long id,
            @RequestBody HisMedicalRecordUpdateRequest request,
            @AuthenticationPrincipal MerchantUserDetails userDetails) {
        
        HisMedicalRecord record = medicalRecordService.updateMedicalRecord(id, request, userDetails.getUserId().longValue());
        
        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "更新成功");
        response.put("data", record);
        
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    @Operation(summary = "查询病历详情", description = "根据 ID 查询病历详细信息")
    public ResponseEntity<Map<String, Object>> getMedicalRecord(
            @PathVariable Long id,
            @AuthenticationPrincipal MerchantUserDetails userDetails) {
        
        HisMedicalRecord record = medicalRecordService.getMedicalRecordById(id, userDetails.getUserId().longValue());
        
        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "查询成功");
        response.put("data", record);
        
        return ResponseEntity.ok(response);
    }

    @GetMapping("/number/{recordNumber}")
    @Operation(summary = "根据病历编号查询", description = "根据病历编号查询病历详细信息")
    public ResponseEntity<Map<String, Object>> getMedicalRecordByNumber(
            @PathVariable String recordNumber,
            @AuthenticationPrincipal MerchantUserDetails userDetails) {
        
        HisMedicalRecord record = medicalRecordService.getMedicalRecordByNumber(recordNumber, userDetails.getUserId().longValue());
        
        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "查询成功");
        response.put("data", record);
        
        return ResponseEntity.ok(response);
    }

    @GetMapping("/search")
    @Operation(summary = "搜索病历", description = "多条件搜索病历列表")
    public ResponseEntity<Map<String, Object>> searchMedicalRecords(
            @ModelAttribute HisMedicalRecordSearchRequest request,
            @AuthenticationPrincipal MerchantUserDetails userDetails) {
        
        Page<HisMedicalRecord> page = medicalRecordService.searchMedicalRecords(
            request, userDetails.getMerchantId().longValue(), userDetails.getUserId().longValue());
        
        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "查询成功");
        response.put("data", page.getRecords());
        response.put("total", page.getTotal());
        response.put("pageNum", page.getCurrent());
        response.put("pageSize", page.getSize());
        
        return ResponseEntity.ok(response);
    }

    @GetMapping("/pet/{petId}")
    @Operation(summary = "根据宠物 ID 查询病历", description = "查询特定宠物的所有病历")
    public ResponseEntity<Map<String, Object>> getMedicalRecordsByPetId(
            @PathVariable Long petId,
            @AuthenticationPrincipal MerchantUserDetails userDetails) {
        
        List<HisMedicalRecord> records = medicalRecordService.getMedicalRecordsByPetId(petId, userDetails.getUserId().longValue());
        
        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "查询成功");
        response.put("data", records);
        
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "删除病历", description = "删除指定病历（只能删除未归档的病历）")
    public ResponseEntity<Map<String, Object>> deleteMedicalRecord(
            @PathVariable Long id,
            @AuthenticationPrincipal MerchantUserDetails userDetails) {
        
        medicalRecordService.deleteMedicalRecord(id, userDetails.getUserId().longValue());
        
        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "删除成功");
        
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/archive")
    @Operation(summary = "归档病历", description = "将已完成的病历归档")
    public ResponseEntity<Map<String, Object>> archiveMedicalRecord(
            @PathVariable Long id,
            @AuthenticationPrincipal MerchantUserDetails userDetails) {
        
        medicalRecordService.archiveMedicalRecord(id, userDetails.getUserId().longValue());
        
        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "归档成功");
        
        return ResponseEntity.ok(response);
    }

    @PostMapping("/batch-archive")
    @Operation(summary = "批量归档病历", description = "批量归档多个病历")
    public ResponseEntity<Map<String, Object>> batchArchiveMedicalRecords(
            @RequestBody List<Long> ids,
            @AuthenticationPrincipal MerchantUserDetails userDetails) {
        
        medicalRecordService.batchArchiveMedicalRecords(ids, userDetails.getUserId().longValue());
        
        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "批量归档成功");
        
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/unarchive")
    @Operation(summary = "取消归档病历", description = "取消病历的归档状态")
    public ResponseEntity<Map<String, Object>> unarchiveMedicalRecord(
            @PathVariable Long id,
            @AuthenticationPrincipal MerchantUserDetails userDetails) {
        
        medicalRecordService.unarchiveMedicalRecord(id, userDetails.getUserId().longValue());
        
        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "取消归档成功");
        
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/complete")
    @Operation(summary = "完成病历", description = "将病历状态标记为已完成")
    public ResponseEntity<Map<String, Object>> completeMedicalRecord(
            @PathVariable Long id,
            @AuthenticationPrincipal MerchantUserDetails userDetails) {
        
        medicalRecordService.completeMedicalRecord(id, userDetails.getUserId().longValue());
        
        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "完成成功");
        
        return ResponseEntity.ok(response);
    }

    @GetMapping("/pending-archive")
    @Operation(summary = "获取待归档病历", description = "获取超过指定天数的已完成病历列表")
    public ResponseEntity<Map<String, Object>> getPendingArchiveRecords(
            @RequestParam(defaultValue = "30") Integer daysThreshold,
            @AuthenticationPrincipal MerchantUserDetails userDetails) {
        
        List<HisMedicalRecord> records = medicalRecordService.getPendingArchiveRecords(
            userDetails.getMerchantId().longValue(), daysThreshold);
        
        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "查询成功");
        response.put("data", records);
        
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/attachments")
    @Operation(summary = "上传病历附件", description = "上传病历相关的图片、文档等附件")
    public ResponseEntity<Map<String, Object>> uploadAttachment(
            @PathVariable Long id,
            @RequestParam("attachmentType") String attachmentType,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam(value = "file", required = false) MultipartFile file,
            @RequestParam(value = "fileUrl", required = false) String fileUrl,
            @AuthenticationPrincipal MerchantUserDetails userDetails) {
        
        HisMedicalRecordAttachmentRequest request = new HisMedicalRecordAttachmentRequest();
        request.setAttachmentType(attachmentType);
        request.setDescription(description);
        request.setFile(file);
        request.setFileUrl(fileUrl);
        
        HisMedicalRecordAttachment attachment = medicalRecordService.uploadAttachment(
            id, request, userDetails.getUserId().longValue());
        
        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "上传成功");
        response.put("data", attachment);
        
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}/attachments")
    @Operation(summary = "获取病历附件列表", description = "获取病历的所有附件")
    public ResponseEntity<Map<String, Object>> getAttachments(
            @PathVariable Long id,
            @AuthenticationPrincipal MerchantUserDetails userDetails) {
        
        List<HisMedicalRecordAttachment> attachments = medicalRecordService.getAttachments(
            id, userDetails.getUserId().longValue());
        
        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "查询成功");
        response.put("data", attachments);
        
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/attachments/{attachmentId}")
    @Operation(summary = "删除病历附件", description = "删除指定的病历附件")
    public ResponseEntity<Map<String, Object>> deleteAttachment(
            @PathVariable Long attachmentId,
            @AuthenticationPrincipal MerchantUserDetails userDetails) {
        
        medicalRecordService.deleteAttachment(attachmentId, userDetails.getUserId().longValue());
        
        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "删除成功");
        
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/permissions")
    @Operation(summary = "授予病历访问权限", description = "授予其他用户访问病历的权限")
    public ResponseEntity<Map<String, Object>> grantPermission(
            @PathVariable Long id,
            @RequestBody HisMedicalRecordPermissionRequest request,
            @AuthenticationPrincipal MerchantUserDetails userDetails) {
        
        HisMedicalRecordPermission permission = medicalRecordService.grantPermission(
            id, request, userDetails.getUserId().longValue());
        
        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "授权成功");
        response.put("data", permission);
        
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}/permissions/{userId}")
    @Operation(summary = "撤销病历访问权限", description = "撤销用户的病历访问权限")
    public ResponseEntity<Map<String, Object>> revokePermission(
            @PathVariable Long id,
            @PathVariable Long userId,
            @AuthenticationPrincipal MerchantUserDetails userDetails) {
        
        medicalRecordService.revokePermission(id, userId, userDetails.getUserId().longValue());
        
        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "撤销成功");
        
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}/permissions")
    @Operation(summary = "获取病历权限列表", description = "获取病历的所有访问权限")
    public ResponseEntity<Map<String, Object>> getPermissions(
            @PathVariable Long id,
            @AuthenticationPrincipal MerchantUserDetails userDetails) {
        
        List<HisMedicalRecordPermission> permissions = medicalRecordService.getPermissions(
            id, userDetails.getUserId().longValue());
        
        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "查询成功");
        response.put("data", permissions);
        
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/sync")
    @Operation(summary = "同步病历", description = "将病历同步到其他机构")
    public ResponseEntity<Map<String, Object>> syncMedicalRecord(
            @PathVariable Long id,
            @RequestParam Long targetMerchantId,
            @AuthenticationPrincipal MerchantUserDetails userDetails) {
        
        HisMedicalRecord record = medicalRecordService.getMedicalRecordById(id, userDetails.getUserId().longValue());
        medicalRecordService.syncMedicalRecord(record, targetMerchantId);
        
        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "同步成功");
        
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/print")
    @Operation(summary = "打印病历", description = "生成病历打印数据")
    public ResponseEntity<Map<String, Object>> printMedicalRecord(
            @PathVariable Long id,
            @RequestBody HisMedicalRecordPrintRequest request,
            @AuthenticationPrincipal MerchantUserDetails userDetails) {
        
        HisMedicalRecordPrintData printData = medicalRecordService.preparePrintData(
            id, request, userDetails.getUserId().longValue());
        
        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "生成成功");
        response.put("data", printData);
        
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/sync-to-user")
    @Operation(summary = "同步病历至用户端", description = "将病历同步到用户端供用户查看")
    public ResponseEntity<Map<String, Object>> syncMedicalRecordToUser(
            @PathVariable Long id,
            @RequestBody HisMedicalRecordSyncRequest request,
            @AuthenticationPrincipal MerchantUserDetails userDetails) {
        
        medicalRecordService.syncMedicalRecordToUser(id, request, userDetails.getUserId().longValue());
        
        Map<String, Object> response = new HashMap<>();
        response.put("code", 200);
        response.put("message", "同步成功");
        
        return ResponseEntity.ok(response);
    }
}
