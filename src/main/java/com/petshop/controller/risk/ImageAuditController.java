package com.petshop.controller.risk;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.risk.ImageAuditDTO;
import com.petshop.dto.risk.ImageAuditRequest;
import com.petshop.entity.risk.RiskImageAudit;
import com.petshop.service.risk.ImageAuditService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * 图片 AI 审核管理 API 控制器
 * 提供图片 AI 审核记录的管理、AI 审核、人工复审等功能
 *
 * @author PetShop
 * @since 2026-04-26
 */
@Tag(name = "图片 AI 审核管理", description = "图片 AI 审核记录管理、AI 审核、人工复审")
@RestController
@RequestMapping("/api/risk/image-audit")
@RequiredArgsConstructor
public class ImageAuditController {

    private final ImageAuditService imageAuditService;

    /**
     * 创建图片审核记录
     */
    @Operation(summary = "创建图片审核记录", description = "添加新的图片 AI 审核记录")
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<ImageAuditDTO> create(
            @Validated @RequestBody ImageAuditRequest.CreateRequest request) {
        RiskImageAudit imageAudit = imageAuditService.create(request);
        return ApiResponse.success(convertToDTO(imageAudit));
    }

    /**
     * 更新图片审核记录
     */
    @Operation(summary = "更新图片审核记录", description = "修改现有图片审核记录信息")
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<ImageAuditDTO> update(
            @Parameter(description = "图片审核记录 ID") @PathVariable Long id,
            @Validated @RequestBody ImageAuditRequest.UpdateRequest request) {
        request.setId(id);
        RiskImageAudit imageAudit = imageAuditService.update(request);
        return ApiResponse.success(convertToDTO(imageAudit));
    }

    /**
     * 删除图片审核记录
     */
    @Operation(summary = "删除图片审核记录", description = "从记录中删除图片审核记录")
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> delete(
            @Parameter(description = "图片审核记录 ID") @PathVariable Long id) {
        imageAuditService.delete(id);
        return ApiResponse.success();
    }

    /**
     * 批量操作图片审核记录
     */
    @Operation(summary = "批量操作", description = "批量通过、拒绝、删除或拉黑图片审核记录")
    @PostMapping("/batch")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> batchOperation(
            @Validated @RequestBody ImageAuditRequest.BatchOperationRequest request) {
        imageAuditService.batchOperation(request);
        return ApiResponse.success();
    }

    /**
     * 根据 ID 查询图片审核记录
     */
    @Operation(summary = "查询图片审核记录", description = "根据 ID 查询图片审核记录详情")
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<ImageAuditDTO> getById(
            @Parameter(description = "图片审核记录 ID") @PathVariable Long id) {
        RiskImageAudit imageAudit = imageAuditService.getById(id);
        return ApiResponse.success(convertToDTO(imageAudit));
    }

    /**
     * 分页查询图片审核记录
     */
    @Operation(summary = "分页查询", description = "分页查询图片审核记录列表")
    @GetMapping("/page")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Page<ImageAuditDTO>> getPage(ImageAuditRequest request) {
        Page<RiskImageAudit> page = imageAuditService.getPage(request);
        Page<ImageAuditDTO> dtoPage = new Page<>(page.getCurrent(), page.getSize(), page.getTotal());
        dtoPage.setRecords(page.getRecords().stream().map(this::convertToDTO).collect(Collectors.toList()));
        return ApiResponse.success(dtoPage);
    }

    /**
     * 查询所有图片审核记录
     */
    @Operation(summary = "查询全部", description = "查询所有图片审核记录")
    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<ImageAuditDTO>> getAll() {
        List<RiskImageAudit> list = imageAuditService.getAll();
        return ApiResponse.success(list.stream().map(this::convertToDTO).collect(Collectors.toList()));
    }

    /**
     * 按审核结果查询
     */
    @Operation(summary = "按审核结果查询", description = "查询指定审核结果的图片审核记录")
    @GetMapping("/result/{auditResult}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<ImageAuditDTO>> getByAuditResult(
            @Parameter(description = "审核结果") @PathVariable String auditResult) {
        List<RiskImageAudit> list = imageAuditService.getByAuditResult(auditResult);
        return ApiResponse.success(list.stream().map(this::convertToDTO).collect(Collectors.toList()));
    }

    /**
     * 按状态查询
     */
    @Operation(summary = "按状态查询", description = "查询指定状态的图片审核记录")
    @GetMapping("/status/{status}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<ImageAuditDTO>> getByStatus(
            @Parameter(description = "状态") @PathVariable String status) {
        List<RiskImageAudit> list = imageAuditService.getByStatus(status);
        return ApiResponse.success(list.stream().map(this::convertToDTO).collect(Collectors.toList()));
    }

    /**
     * 按图片类型查询
     */
    @Operation(summary = "按图片类型查询", description = "查询指定图片类型的审核记录")
    @GetMapping("/type/{imageType}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<ImageAuditDTO>> getByImageType(
            @Parameter(description = "图片类型") @PathVariable String imageType) {
        List<RiskImageAudit> list = imageAuditService.getByImageType(imageType);
        return ApiResponse.success(list.stream().map(this::convertToDTO).collect(Collectors.toList()));
    }

    /**
     * 查询待审核的图片
     */
    @Operation(summary = "查询待审核", description = "查询所有待审核的图片")
    @GetMapping("/pending")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<ImageAuditDTO>> getPending() {
        List<RiskImageAudit> list = imageAuditService.getPending();
        return ApiResponse.success(list.stream().map(this::convertToDTO).collect(Collectors.toList()));
    }

    /**
     * 查询需要人工复审的图片
     */
    @Operation(summary = "查询需人工复审", description = "查询所有需要人工复审的图片")
    @GetMapping("/manual-review")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<ImageAuditDTO>> getNeedsManualReview() {
        List<RiskImageAudit> list = imageAuditService.getNeedsManualReview();
        return ApiResponse.success(list.stream().map(this::convertToDTO).collect(Collectors.toList()));
    }

    /**
     * 人工复审
     */
    @Operation(summary = "人工复审", description = "对图片进行人工复审")
    @PostMapping("/manual-review")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<ImageAuditDTO> manualReview(
            @Validated @RequestBody ImageAuditRequest.ManualReviewRequest request) {
        RiskImageAudit imageAudit = imageAuditService.manualReview(request);
        return ApiResponse.success(convertToDTO(imageAudit));
    }

    /**
     * 添加到黑名单
     */
    @Operation(summary = "加入黑名单", description = "将图片加入黑名单")
    @PostMapping("/{id}/blacklist")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> addToBlacklist(
            @Parameter(description = "图片审核记录 ID") @PathVariable Long id,
            @Validated @RequestBody ImageAuditRequest.AddToBlacklistRequest request) {
        request.setId(id);
        imageAuditService.addToBlacklist(request);
        return ApiResponse.success();
    }

    /**
     * 从黑名单移除
     */
    @Operation(summary = "移出黑名单", description = "将图片从黑名单移除")
    @DeleteMapping("/{id}/blacklist")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> removeFromBlacklist(
            @Parameter(description = "图片审核记录 ID") @PathVariable Long id) {
        imageAuditService.removeFromBlacklist(id);
        return ApiResponse.success();
    }

    /**
     * 检查图片是否在黑名单中
     */
    @Operation(summary = "检查黑名单", description = "检查图片是否在黑名单中")
    @GetMapping("/blacklist/check")
    public ApiResponse<Map<String, Boolean>> isBlacklisted(
            @Parameter(description = "图片 URL") @RequestParam String imageUrl) {
        boolean blacklisted = imageAuditService.isBlacklisted(imageUrl);
        Map<String, Boolean> result = Map.of("blacklisted", blacklisted);
        return ApiResponse.success(result);
    }

    /**
     * 统计各审核结果的图片数量
     */
    @Operation(summary = "按审核结果统计", description = "统计各审核结果的图片数量")
    @GetMapping("/stats/audit-result")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<Map<String, Object>>> countByAuditResult() {
        return ApiResponse.success(imageAuditService.countByAuditResult());
    }

    /**
     * 统计各状态的图片数量
     */
    @Operation(summary = "按状态统计", description = "统计各状态的图片数量")
    @GetMapping("/stats/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<Map<String, Object>>> countByStatus() {
        return ApiResponse.success(imageAuditService.countByStatus());
    }

    /**
     * 统计各图片类型的数量
     */
    @Operation(summary = "按图片类型统计", description = "统计各图片类型的数量")
    @GetMapping("/stats/image-type")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<Map<String, Object>>> countByImageType() {
        return ApiResponse.success(imageAuditService.countByImageType());
    }

    /**
     * 统计黑名单图片数量
     */
    @Operation(summary = "统计黑名单", description = "统计黑名单图片数量")
    @GetMapping("/stats/blacklisted")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Long> countBlacklisted() {
        return ApiResponse.success(imageAuditService.countBlacklisted());
    }

    /**
     * 统计总数
     */
    @Operation(summary = "统计总数", description = "统计图片审核记录总数")
    @GetMapping("/stats/total")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Long> countTotal() {
        return ApiResponse.success(imageAuditService.countTotal());
    }

    /**
     * 统计概览
     */
    @Operation(summary = "统计概览", description = "获取图片审核统计概览")
    @GetMapping("/stats/overview")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Map<String, Object>> getOverview() {
        Map<String, Object> overview = new HashMap<>();
        overview.put("total", imageAuditService.countTotal());
        overview.put("blacklisted", imageAuditService.countBlacklisted());
        overview.put("pending", imageAuditService.countByStatus().stream()
                .filter(m -> "pending".equals(m.get("status")))
                .mapToInt(m -> ((Number) m.get("count")).intValue())
                .sum());
        overview.put("byAuditResult", imageAuditService.countByAuditResult());
        overview.put("byImageType", imageAuditService.countByImageType());
        return ApiResponse.success(overview);
    }

    /**
     * 模拟 AI 审核（用于测试）
     */
    @Operation(summary = "模拟 AI 审核", description = "模拟 AI 审核结果（测试用）")
    @PostMapping("/{id}/simulate-ai")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<ImageAuditDTO> simulateAiAudit(
            @Parameter(description = "图片审核记录 ID") @PathVariable Long id) {
        RiskImageAudit imageAudit = imageAuditService.simulateAiAudit(id);
        return ApiResponse.success(convertToDTO(imageAudit));
    }

    /**
     * 将实体转换为 DTO
     */
    private ImageAuditDTO convertToDTO(RiskImageAudit imageAudit) {
        if (imageAudit == null) {
            return null;
        }
        
        ImageAuditDTO dto = ImageAuditDTO.builder()
                .id(imageAudit.getId())
                .imageUrl(imageAudit.getImageUrl())
                .imageType(imageAudit.getImageType())
                .entityId(imageAudit.getEntityId())
                .uploadUserId(imageAudit.getUploadUserId())
                .auditSource(imageAudit.getAuditSource())
                .aiService(imageAudit.getAiService())
                .auditResult(imageAudit.getAuditResult())
                .aiConfidenceScore(imageAudit.getAiConfidenceScore())
                .manualReviewerId(imageAudit.getManualReviewerId())
                .manualReviewOpinion(imageAudit.getManualReviewOpinion())
                .manualReviewAt(imageAudit.getManualReviewAt())
                .blacklisted(imageAudit.getBlacklisted())
                .blacklistReason(imageAudit.getBlacklistReason())
                .status(imageAudit.getStatus())
                .createdAt(imageAudit.getCreatedAt())
                .updatedAt(imageAudit.getUpdatedAt())
                .build();

        try {
            if (imageAudit.getViolationTypes() != null) {
                dto.setViolationTypes(new com.fasterxml.jackson.databind.ObjectMapper()
                        .readValue(imageAudit.getViolationTypes(), new com.fasterxml.jackson.core.type.TypeReference<List<String>>() {}));
            }
            if (imageAudit.getAiLabels() != null) {
                dto.setAiLabels(new com.fasterxml.jackson.databind.ObjectMapper()
                        .readValue(imageAudit.getAiLabels(), new com.fasterxml.jackson.core.type.TypeReference<List<String>>() {}));
            }
        } catch (Exception e) {
            // JSON 解析失败时忽略
        }

        return dto;
    }
}
