package com.petshop.controller;

import com.petshop.dto.*;
import com.petshop.dto.response.ApiResponse;
import com.petshop.entity.DocumentPreviewRecord;
import com.petshop.entity.DocumentThumbnail;
import com.petshop.service.DocumentPreviewService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/document-preview")
@RequiredArgsConstructor
@Tag(name = "文档预览", description = "文档预览相关接口")
public class DocumentPreviewController {

    private final DocumentPreviewService documentPreviewService;

    @PostMapping("/create")
    @Operation(summary = "创建文档预览", description = "为指定文档创建预览链接")
    public ApiResponse<DocumentPreviewResponse> createPreview(
            @Valid @RequestBody DocumentPreviewRequest request) {
        DocumentPreviewResponse response = documentPreviewService.createPreview(request);
        return ApiResponse.success(response);
    }

    @GetMapping("/{previewId}")
    @Operation(summary = "获取预览信息", description = "根据预览ID获取预览详情")
    public ApiResponse<DocumentPreviewResponse> getPreview(
            @Parameter(description = "预览ID") @PathVariable Long previewId,
            @Parameter(description = "预览令牌") @RequestParam String previewToken) {
        DocumentPreviewResponse response = documentPreviewService.getPreview(previewId, previewToken);
        return ApiResponse.success(response);
    }

    @GetMapping("/{previewId}/info")
    @Operation(summary = "获取预览基本信息", description = "获取预览的基本信息（不含敏感数据）")
    public ApiResponse<DocumentPreviewDTO> getPreviewInfo(
            @Parameter(description = "预览ID") @PathVariable Long previewId) {
        DocumentPreviewDTO dto = documentPreviewService.getPreviewInfo(previewId);
        return ApiResponse.success(dto);
    }

    @DeleteMapping("/{previewId}")
    @Operation(summary = "删除预览", description = "删除指定的文档预览")
    public ApiResponse<Void> deletePreview(
            @Parameter(description = "预览ID") @PathVariable Long previewId) {
        documentPreviewService.deletePreview(previewId);
        return ApiResponse.success();
    }

    @GetMapping("/{previewId}/thumbnails")
    @Operation(summary = "获取缩略图列表", description = "获取文档的所有缩略图")
    public ApiResponse<List<DocumentThumbnail>> getThumbnails(
            @Parameter(description = "预览ID") @PathVariable Long previewId,
            @Parameter(description = "分辨率") @RequestParam(required = false) String resolution) {
        List<DocumentThumbnail> thumbnails = documentPreviewService.getThumbnails(previewId, resolution);
        return ApiResponse.success(thumbnails);
    }

    @GetMapping("/{previewId}/thumbnails/{pageNumber}")
    @Operation(summary = "获取指定页缩略图", description = "获取指定页码的缩略图")
    public ApiResponse<DocumentThumbnail> getThumbnail(
            @Parameter(description = "预览ID") @PathVariable Long previewId,
            @Parameter(description = "页码") @PathVariable Integer pageNumber) {
        DocumentThumbnail thumbnail = documentPreviewService.getThumbnail(previewId, pageNumber);
        return ApiResponse.success(thumbnail);
    }

    @PostMapping("/{previewId}/search")
    @Operation(summary = "文档内搜索", description = "在文档中搜索关键词")
    public ApiResponse<DocumentSearchResponse> searchInDocument(
            @Parameter(description = "预览ID") @PathVariable Long previewId,
            @Valid @RequestBody DocumentSearchRequest request) {
        request.setPreviewId(previewId);
        DocumentSearchResponse response = documentPreviewService.searchInDocument(previewId, request);
        return ApiResponse.success(response);
    }

    @PostMapping("/{previewId}/record")
    @Operation(summary = "创建预览记录", description = "记录用户预览行为")
    public ApiResponse<DocumentPreviewRecord> createPreviewRecord(
            @Parameter(description = "预览ID") @PathVariable Long previewId,
            @Parameter(description = "用户ID") @RequestParam Long userId,
            @Parameter(description = "用户类型") @RequestParam String userType,
            @Parameter(description = "用户名") @RequestParam String userName,
            HttpServletRequest request) {
        String ipAddress = getClientIp(request);
        String deviceInfo = request.getHeader("User-Agent");
        String browserInfo = request.getHeader("User-Agent");

        DocumentPreviewRecord record = documentPreviewService.createPreviewRecord(
                previewId, userId, userType, userName, ipAddress, deviceInfo, browserInfo);
        return ApiResponse.success(record);
    }

    @PutMapping("/record/{recordId}")
    @Operation(summary = "更新预览记录", description = "更新预览记录的详细信息")
    public ApiResponse<Void> updatePreviewRecord(
            @Parameter(description = "记录ID") @PathVariable Long recordId,
            @Parameter(description = "预览时长(秒)") @RequestParam(required = false) Integer duration,
            @Parameter(description = "预览页数") @RequestParam(required = false) Integer viewedPages,
            @Parameter(description = "是否下载") @RequestParam(required = false) Boolean downloaded,
            @Parameter(description = "是否打印") @RequestParam(required = false) Boolean printed) {
        documentPreviewService.updatePreviewRecord(recordId, duration, viewedPages, downloaded, printed);
        return ApiResponse.success();
    }

    @GetMapping("/records/{documentId}")
    @Operation(summary = "获取文档预览记录", description = "获取指定文档的所有预览记录")
    public ApiResponse<List<DocumentPreviewRecord>> getPreviewRecords(
            @Parameter(description = "文档ID") @PathVariable Long documentId) {
        List<DocumentPreviewRecord> records = documentPreviewService.getPreviewRecords(documentId);
        return ApiResponse.success(records);
    }

    @GetMapping("/history")
    @Operation(summary = "获取用户预览历史", description = "获取用户的预览历史记录")
    public ApiResponse<List<DocumentPreviewRecord>> getUserPreviewHistory(
            @Parameter(description = "用户ID") @RequestParam Long userId,
            @Parameter(description = "用户类型") @RequestParam String userType) {
        List<DocumentPreviewRecord> history = documentPreviewService.getUserPreviewHistory(userId, userType);
        return ApiResponse.success(history);
    }

    @GetMapping("/by-document/{documentId}")
    @Operation(summary = "根据文档ID获取预览", description = "获取指定文档的最新有效预览")
    public ApiResponse<DocumentPreviewDTO> getPreviewByDocumentId(
            @Parameter(description = "文档ID") @PathVariable Long documentId,
            @Parameter(description = "文档类型") @RequestParam String documentType) {
        var preview = documentPreviewService.findByDocumentId(documentId, documentType);
        if (preview == null) {
            return ApiResponse.success(null);
        }
        DocumentPreviewDTO dto = DocumentPreviewDTO.builder()
                .id(preview.getId())
                .documentId(preview.getDocumentId())
                .documentType(preview.getDocumentType())
                .originalFileName(preview.getOriginalFileName())
                .fileFormat(preview.getFileFormat())
                .fileSize(preview.getFileSize())
                .previewUrl(preview.getPreviewUrl())
                .thumbnailUrl(preview.getThumbnailUrl())
                .totalPages(preview.getTotalPages())
                .watermarkText(preview.getWatermarkText())
                .allowDownload(preview.getAllowDownload())
                .allowPrint(preview.getAllowPrint())
                .convertStatus(preview.getConvertStatus())
                .createdAt(preview.getCreatedAt())
                .expiredAt(preview.getExpiredAt())
                .build();
        return ApiResponse.success(dto);
    }

    @PostMapping("/check-permission")
    @Operation(summary = "检查访问权限", description = "检查用户是否有权限预览文档")
    public ApiResponse<Boolean> checkAccessPermission(
            @Parameter(description = "文档ID") @RequestParam Long documentId,
            @Parameter(description = "用户ID") @RequestParam Long userId,
            @Parameter(description = "用户类型") @RequestParam String userType) {
        boolean hasPermission = documentPreviewService.checkAccessPermission(documentId, userId, userType);
        return ApiResponse.success(hasPermission);
    }

    @PostMapping("/clean-expired")
    @Operation(summary = "清理过期预览", description = "清理所有过期的预览记录")
    public ApiResponse<Void> cleanExpiredPreviews() {
        documentPreviewService.cleanExpiredPreviews();
        return ApiResponse.success();
    }

    private String getClientIp(HttpServletRequest request) {
        String ip = request.getHeader("X-Forwarded-For");
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("Proxy-Client-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("WL-Proxy-Client-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getRemoteAddr();
        }
        if (ip != null && ip.contains(",")) {
            ip = ip.split(",")[0].trim();
        }
        return ip;
    }
}
