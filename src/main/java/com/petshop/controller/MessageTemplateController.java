package com.petshop.controller;

import com.petshop.dto.CreateTemplateRequest;
import com.petshop.dto.MessageTemplateDTO;
import com.petshop.dto.response.ApiResponse;
import com.petshop.service.MessageTemplateService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;

@Tag(name = "消息模板管理", description = "消息模板相关接口")
@RestController
@RequestMapping("/api/message-templates")
public class MessageTemplateController {

    @Autowired
    private MessageTemplateService templateService;

    @Operation(summary = "创建模板", description = "创建新的消息模板")
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<MessageTemplateDTO>> createTemplate(
            @Parameter(description = "模板信息") @Valid @RequestBody CreateTemplateRequest request,
            @Parameter(description = "创建者ID") @RequestParam Long createdBy) {
        MessageTemplateDTO template = templateService.createTemplate(request, createdBy);
        return ResponseEntity.ok(ApiResponse.success("模板创建成功", template));
    }

    @Operation(summary = "更新模板", description = "更新消息模板")
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<MessageTemplateDTO>> updateTemplate(
            @Parameter(description = "模板ID") @PathVariable Long id,
            @Parameter(description = "模板信息") @Valid @RequestBody CreateTemplateRequest request) {
        MessageTemplateDTO template = templateService.updateTemplate(id, request);
        return ResponseEntity.ok(ApiResponse.success("模板更新成功", template));
    }

    @Operation(summary = "获取模板列表", description = "获取所有消息模板")
    @GetMapping
    public ResponseEntity<ApiResponse<List<MessageTemplateDTO>>> getAllTemplates() {
        List<MessageTemplateDTO> templates = templateService.getAllTemplates();
        return ResponseEntity.ok(ApiResponse.success(templates));
    }

    @Operation(summary = "获取模板详情", description = "根据ID获取模板详情")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<MessageTemplateDTO>> getTemplate(
            @Parameter(description = "模板ID") @PathVariable Long id) {
        MessageTemplateDTO template = templateService.getTemplateById(id);
        return ResponseEntity.ok(ApiResponse.success(template));
    }

    @Operation(summary = "根据编码获取模板", description = "根据编码获取模板")
    @GetMapping("/code/{code}")
    public ResponseEntity<ApiResponse<MessageTemplateDTO>> getTemplateByCode(
            @Parameter(description = "模板编码") @PathVariable String code) {
        MessageTemplateDTO template = templateService.getTemplateByCode(code);
        return ResponseEntity.ok(ApiResponse.success(template));
    }

    @Operation(summary = "按类型获取模板", description = "按类型获取模板列表")
    @GetMapping("/type/{type}")
    public ResponseEntity<ApiResponse<List<MessageTemplateDTO>>> getTemplatesByType(
            @Parameter(description = "模板类型") @PathVariable String type) {
        List<MessageTemplateDTO> templates = templateService.getTemplatesByType(type);
        return ResponseEntity.ok(ApiResponse.success(templates));
    }

    @Operation(summary = "删除模板", description = "删除消息模板")
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteTemplate(
            @Parameter(description = "模板ID") @PathVariable Long id) {
        templateService.deleteTemplate(id);
        return ResponseEntity.ok(ApiResponse.success("模板删除成功", null));
    }

    @Operation(summary = "切换模板状态", description = "启用或禁用模板")
    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> toggleTemplateStatus(
            @Parameter(description = "模板ID") @PathVariable Long id,
            @Parameter(description = "状态") @RequestParam String status) {
        templateService.toggleTemplateStatus(id, status);
        return ResponseEntity.ok(ApiResponse.success("状态更新成功", null));
    }

    @Operation(summary = "创建新版本", description = "创建模板的新版本")
    @PostMapping("/{id}/version")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<MessageTemplateDTO>> createNewVersion(
            @Parameter(description = "模板ID") @PathVariable Long id,
            @Parameter(description = "模板信息") @Valid @RequestBody CreateTemplateRequest request,
            @Parameter(description = "创建者ID") @RequestParam Long createdBy) {
        MessageTemplateDTO template = templateService.createNewVersion(id, request, createdBy);
        return ResponseEntity.ok(ApiResponse.success("新版本创建成功", template));
    }

    @Operation(summary = "获取模板版本列表", description = "获取模板的所有版本")
    @GetMapping("/versions/{code}")
    public ResponseEntity<ApiResponse<List<MessageTemplateDTO>>> getTemplateVersions(
            @Parameter(description = "模板编码") @PathVariable String code) {
        List<MessageTemplateDTO> templates = templateService.getTemplateVersions(code);
        return ResponseEntity.ok(ApiResponse.success(templates));
    }

    @Operation(summary = "预览模板", description = "预览模板渲染效果")
    @PostMapping("/{id}/preview")
    public ResponseEntity<ApiResponse<String>> previewTemplate(
            @Parameter(description = "模板ID") @PathVariable Long id,
            @Parameter(description = "变量") @RequestBody Map<String, String> variables) {
        String content = templateService.previewTemplate(id, variables);
        return ResponseEntity.ok(ApiResponse.success(content));
    }
}
