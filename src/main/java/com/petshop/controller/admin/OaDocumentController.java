package com.petshop.controller.admin;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.OaDocumentDTO;
import com.petshop.dto.OaDocumentRequest;
import com.petshop.dto.oa.DocumentReadDTO;
import com.petshop.dto.oa.DocumentStatsDTO;
import com.petshop.enums.DocumentStatus;
import com.petshop.service.OaDocumentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 平台端公文管理控制器
 * 提供公文的创建、编辑、删除、发布、查询、阅读记录、统计等功能
 */
@Tag(name = "平台端公文管理", description = "平台端 OA 公文管理相关接口")
@RestController
@RequestMapping("/api/admin/oa/document")
@PreAuthorize("hasRole('ADMIN')")
public class OaDocumentController {

    private final OaDocumentService documentService;

    public OaDocumentController(OaDocumentService documentService) {
        this.documentService = documentService;
    }

    // ==================== 公文管理接口 ====================

    /**
     * 创建公文
     *
     * @param request 公文创建请求
     * @return 公文 ID
     */
    @Operation(summary = "创建公文", description = "创建新的公文，状态默认为草稿")
    @PostMapping
    public ResponseEntity<ApiResponse<Long>> createDocument(
            @Valid @RequestBody @Parameter(description = "公文创建请求") OaDocumentRequest request) {
        Long documentId = documentService.createDocument(request, 0L, 0L);
        return ResponseEntity.ok(ApiResponse.<Long>success("公文创建成功", documentId));
    }

    /**
     * 更新公文
     *
     * @param id 公文 ID
     * @param request 公文更新请求
     * @return 是否更新成功
     */
    @Operation(summary = "更新公文", description = "更新公文信息，只能更新草稿状态的公文")
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Boolean>> updateDocument(
            @PathVariable @Parameter(description = "公文 ID") Integer id,
            @Valid @RequestBody @Parameter(description = "公文更新请求") OaDocumentRequest request) {
        boolean result = documentService.updateDocument(id.longValue(), request, 0L);
        return ResponseEntity.ok(ApiResponse.success("公文更新成功", result));
    }

    /**
     * 删除公文
     *
     * @param id 公文 ID
     * @return 是否删除成功
     */
    @Operation(summary = "删除公文", description = "删除公文，只能删除自己创建的公文")
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Boolean>> deleteDocument(
            @PathVariable @Parameter(description = "公文 ID") Integer id) {
        boolean result = documentService.deleteDocument(id.longValue(), 0L);
        return ResponseEntity.ok(ApiResponse.success("公文删除成功", result));
    }

    /**
     * 发布公文
     *
     * @param id 公文 ID
     * @return 是否发布成功
     */
    @Operation(summary = "发布公文", description = "发布草稿状态的公文，发布后所有人可见")
    @PostMapping("/{id}/publish")
    public ResponseEntity<ApiResponse<Boolean>> publishDocument(
            @PathVariable @Parameter(description = "公文 ID") Integer id) {
        boolean result = documentService.publishDocument(id.longValue(), 0L);
        return ResponseEntity.ok(ApiResponse.success("公文发布成功", result));
    }

    /**
     * 获取公文详情
     *
     * @param id 公文 ID
     * @return 公文详情
     */
    @Operation(summary = "获取公文详情", description = "根据公文 ID 获取公文详细信息")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<OaDocumentDTO>> getDocumentDetail(
            @PathVariable @Parameter(description = "公文 ID") Integer id) {
        OaDocumentDTO document = documentService.getDocumentDetail(id.longValue(), 0L);
        return ResponseEntity.ok(ApiResponse.success(document));
    }

    /**
     * 获取公文列表
     *
     * @param status 公文状态（可选）
     * @param type 公文类型（可选）
     * @param keyword 搜索关键字（可选）
     * @param startDate 开始日期（可选）
     * @param endDate 结束日期（可选）
     * @return 公文列表
     */
    @Operation(summary = "获取公文列表", description = "获取公文列表，支持状态、类型、关键字、日期范围筛选")
    @GetMapping("/list")
    public ResponseEntity<ApiResponse<List<OaDocumentDTO>>> getDocumentList(
            @RequestParam(required = false) @Parameter(description = "公文状态") String status,
            @RequestParam(required = false) @Parameter(description = "公文类型") String type,
            @RequestParam(required = false) @Parameter(description = "搜索关键字") String keyword,
            @RequestParam(required = false) @Parameter(description = "开始日期") @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @RequestParam(required = false) @Parameter(description = "结束日期") @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        List<OaDocumentDTO> documents = documentService.getDocumentList(status, type, keyword, startDate, endDate);
        return ResponseEntity.ok(ApiResponse.success(documents));
    }

    // ==================== 公文阅读接口 ====================

    /**
     * 阅读公文
     *
     * @param id 公文 ID
     * @return 是否阅读成功
     */
    @Operation(summary = "阅读公文", description = "标记公文为已读，记录阅读时间")
    @PostMapping("/{id}/read")
    public ResponseEntity<ApiResponse<Boolean>> readDocument(
            @PathVariable @Parameter(description = "公文 ID") Integer id) {
        boolean result = documentService.readDocument(id.longValue(), 0L);
        return ResponseEntity.ok(ApiResponse.success("阅读成功", result));
    }

    /**
     * 确认公文
     *
     * @param id 公文 ID
     * @return 是否确认成功
     */
    @Operation(summary = "确认公文", description = "确认已阅读的公文，仅对需要确认的公文有效")
    @PostMapping("/{id}/confirm")
    public ResponseEntity<ApiResponse<Boolean>> confirmDocument(
            @PathVariable @Parameter(description = "公文 ID") Integer id) {
        boolean result = documentService.confirmDocument(id.longValue(), 0L);
        return ResponseEntity.ok(ApiResponse.success("确认成功", result));
    }

    /**
     * 获取阅读记录
     *
     * @param id 公文 ID
     * @param confirmed 是否已确认（可选）
     * @return 阅读记录列表
     */
    @Operation(summary = "获取阅读记录", description = "获取公文的阅读记录列表，支持按确认状态筛选")
    @GetMapping("/{id}/reads")
    public ResponseEntity<ApiResponse<List<DocumentReadDTO>>> getDocumentReads(
            @PathVariable @Parameter(description = "公文 ID") Integer id,
            @RequestParam(required = false) @Parameter(description = "是否已确认") Boolean confirmed) {
        List<DocumentReadDTO> reads = documentService.getDocumentReads(id.longValue(), confirmed);
        return ResponseEntity.ok(ApiResponse.success(reads));
    }

    /**
     * 获取统计信息
     *
     * @param id 公文 ID
     * @return 统计信息
     */
    @Operation(summary = "获取公文统计", description = "获取单篇公文的统计信息，包括阅读人数、确认人数等")
    @GetMapping("/{id}/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDocumentStats(
            @PathVariable @Parameter(description = "公文 ID") Integer id) {
        Map<String, Object> stats = new HashMap<>();
        stats.put("readCount", documentService.getReadCount(id.longValue()));
        stats.put("confirmCount", documentService.getConfirmationCount(id.longValue()));
        stats.put("unconfirmedCount", documentService.getUnconfirmedCount(id.longValue()));
        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    // ==================== 公文统计接口 ====================

    /**
     * 概览统计
     *
     * @return 概览统计数据
     */
    @Operation(summary = "公文概览统计", description = "获取公文整体统计数据，包括总数、发布数、阅读数等")
    @GetMapping("/stats/overview")
    public ResponseEntity<ApiResponse<DocumentStatsDTO>> getOverviewStats() {
        DocumentStatsDTO stats = documentService.getOverviewStats();
        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    /**
     * 趋势统计
     *
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @param type 统计类型（按日/周/月）
     * @return 趋势统计数据
     */
    @Operation(summary = "公文趋势统计", description = "获取公文发布和阅读的趋势数据，支持按日、周、月统计")
    @GetMapping("/stats/trend")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getTrendStats(
            @RequestParam @Parameter(description = "开始日期", required = true) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @RequestParam @Parameter(description = "结束日期", required = true) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate,
            @RequestParam(defaultValue = "day") @Parameter(description = "统计类型：day-按日，week-按周，month-按月") String type) {
        
        Map<String, Object> trendStats = documentService.getTrendStats(startDate, endDate, type);
        return ResponseEntity.ok(ApiResponse.success(trendStats));
    }
}
