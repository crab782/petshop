package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.api.ApiApplicationDTO;
import com.petshop.dto.api.ApiApplicationRequest;
import com.petshop.entity.api.ApiApplication;
import com.petshop.service.api.ApiApplicationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

/**
 * 开发者端：应用管理控制器
 */
@RestController
@RequestMapping("/api/v1/developer/applications")
@RequiredArgsConstructor
@Tag(name = "开发者端 - 应用管理", description = "开发者 API 应用申请和管理接口")
public class DeveloperApplicationController {

    private final ApiApplicationService apiApplicationService;

    @PostMapping
    @Operation(summary = "创建应用", description = "创建新的 API 应用")
    public ResponseEntity<ApiResponse<ApiApplicationDTO>> createApplication(
            @Valid @RequestBody ApiApplicationRequest request,
            @Parameter(description = "开发者 ID", required = true) @RequestParam Integer developerId,
            @Parameter(description = "所有者类型") @RequestParam(defaultValue = "user") String ownerType) {
        
        ApiApplication application = apiApplicationService.createApplication(request, developerId, ownerType);
        return ResponseEntity.ok(ApiResponse.success("应用创建成功", convertToDTO(application)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "获取应用详情", description = "根据应用 ID 获取详细信息")
    public ResponseEntity<ApiResponse<ApiApplicationDTO>> getApplication(
            @Parameter(description = "应用 ID", required = true) @PathVariable Integer id) {
        
        ApiApplication application = apiApplicationService.getApplicationById(id);
        return ResponseEntity.ok(ApiResponse.success(convertToDTO(application)));
    }

    @GetMapping
    @Operation(summary = "获取应用列表", description = "获取开发者的所有应用列表")
    public ResponseEntity<ApiResponse<List<ApiApplicationDTO>>> getApplications(
            @Parameter(description = "开发者 ID", required = true) @RequestParam Integer developerId,
            @Parameter(description = "所有者类型") @RequestParam(required = false) String ownerType) {
        
        List<ApiApplication> applications = apiApplicationService.getApplicationsByOwnerId(developerId, ownerType);
        List<ApiApplicationDTO> dtos = applications.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success(dtos));
    }

    @PutMapping("/{id}")
    @Operation(summary = "更新应用信息", description = "更新应用的基本信息")
    public ResponseEntity<ApiResponse<ApiApplicationDTO>> updateApplication(
            @Parameter(description = "应用 ID", required = true) @PathVariable Integer id,
            @Valid @RequestBody ApiApplicationRequest request) {
        
        ApiApplication application = apiApplicationService.getApplicationById(id);
        
        application.setName(request.getName());
        application.setDescription(request.getDescription());
        application.setCallbackUrl(request.getCallbackUrl());
        application.setIcon(request.getIcon());
        application.setWebsite(request.getWebsite());
        application.setContactName(request.getContactName());
        application.setContactEmail(request.getContactEmail());
        application.setContactPhone(request.getContactPhone());
        application.setUpdatedAt(java.time.LocalDateTime.now());
        
        apiApplicationService.updateById(application);
        
        return ResponseEntity.ok(ApiResponse.success("应用更新成功", convertToDTO(application)));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "删除应用", description = "删除指定的 API 应用")
    public ResponseEntity<ApiResponse<Boolean>> deleteApplication(
            @Parameter(description = "应用 ID", required = true) @PathVariable Integer id) {
        
        boolean result = apiApplicationService.removeById(id);
        return ResponseEntity.ok(ApiResponse.success("应用删除成功", result));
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
