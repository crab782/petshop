package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.api.ApiApplicationDTO;
import com.petshop.dto.api.ApiApplicationAuditRequest;
import com.petshop.entity.api.ApiApplication;
import com.petshop.service.api.ApiApplicationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

/**
 * 平台端：API 应用管理控制器
 */
@RestController
@RequestMapping("/api/v1/admin/api-applications")
@RequiredArgsConstructor
@Tag(name = "平台端-API 应用管理", description = "平台端 API 应用审核和管理接口")
public class AdminApiApplicationController {

    private final ApiApplicationService apiApplicationService;

    @GetMapping
    @Operation(summary = "获取所有应用列表", description = "获取所有 API 应用列表（平台端）")
    public ResponseEntity<ApiResponse<List<ApiApplicationDTO>>> listApplications(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String appType) {
        
        List<ApiApplication> applications;
        
        if (status != null) {
            applications = apiApplicationService.getApplicationsByStatus(status);
        } else {
            applications = apiApplicationService.list();
        }
        
        List<ApiApplicationDTO> dtos = applications.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        
        return ResponseEntity.ok(ApiResponse.success(dtos));
    }

    @GetMapping("/{id}")
    @Operation(summary = "获取应用详情", description = "根据应用 ID 获取详细信息")
    public ResponseEntity<ApiResponse<ApiApplicationDTO>> getApplication(
            @Parameter(description = "应用 ID", required = true) @PathVariable Integer id) {
        
        ApiApplication application = apiApplicationService.getApplicationById(id);
        return ResponseEntity.ok(ApiResponse.success(convertToDTO(application)));
    }

    @PutMapping("/{id}/audit")
    @Operation(summary = "审核应用", description = "平台管理员审核 API 应用")
    public ResponseEntity<ApiResponse<ApiApplicationDTO>> auditApplication(
            @Parameter(description = "应用 ID", required = true) @PathVariable Integer id,
            @RequestBody ApiApplicationAuditRequest request,
            @Parameter(description = "审核人 ID", required = true) @RequestParam Integer auditorId) {
        
        ApiApplication application = apiApplicationService.auditApplication(id, request, auditorId);
        return ResponseEntity.ok(ApiResponse.success("审核完成", convertToDTO(application)));
    }

    @PutMapping("/{id}/status")
    @Operation(summary = "更新应用状态", description = "更新应用状态（暂停/恢复）")
    public ResponseEntity<ApiResponse<Boolean>> updateStatus(
            @Parameter(description = "应用 ID", required = true) @PathVariable Integer id,
            @Parameter(description = "状态", required = true) @RequestParam String status) {
        
        boolean result = apiApplicationService.updateApplicationStatus(id, status);
        return ResponseEntity.ok(ApiResponse.success("状态更新成功", result));
    }

    @GetMapping("/pending")
    @Operation(summary = "获取待审核应用", description = "获取所有待审核的应用列表")
    public ResponseEntity<ApiResponse<List<ApiApplicationDTO>>> getPendingApplications() {
        List<ApiApplication> applications = apiApplicationService.getPendingApplications();
        List<ApiApplicationDTO> dtos = applications.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success(dtos));
    }

    private ApiApplicationDTO convertToDTO(ApiApplication application) {
        ApiApplicationDTO dto = new ApiApplicationDTO();
        dto.setId(application.getId());
        dto.setName(application.getName());
        dto.setDescription(application.getDescription());
        dto.setAppType(application.getAppType());
        dto.setOwnerId(application.getOwnerId());
        dto.setOwnerType(application.getOwnerType());
        dto.setStatus(application.getStatus());
        dto.setCallbackUrl(application.getCallbackUrl());
        dto.setIcon(application.getIcon());
        dto.setWebsite(application.getWebsite());
        dto.setContactName(application.getContactName());
        dto.setContactEmail(application.getContactEmail());
        dto.setContactPhone(application.getContactPhone());
        dto.setAuditorId(application.getAuditorId());
        dto.setAuditedAt(application.getAuditedAt());
        dto.setAuditRemark(application.getAuditRemark());
        dto.setCreatedAt(application.getCreatedAt());
        dto.setUpdatedAt(application.getUpdatedAt());
        return dto;
    }
}
