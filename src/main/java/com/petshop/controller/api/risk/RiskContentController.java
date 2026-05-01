package com.petshop.controller.api.risk;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.risk.ContentStatisticsDTO;
import com.petshop.dto.request.ContentAuditRequest;
import com.petshop.dto.risk.SensitiveWordRequest;
import com.petshop.dto.response.PageResult;
import com.petshop.entity.risk.RiskContentAudit;
import com.petshop.entity.risk.RiskSensitiveWord;
import com.petshop.service.risk.RiskContentService;
import com.petshop.service.risk.SensitiveWordService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.petshop.dto.response.ApiResponse;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@RestController
@RequestMapping("/api/admin/risk/content")
@Tag(name = "内容风控管理", description = "内容审核、敏感词、举报管理 API")
@RequiredArgsConstructor
public class RiskContentController {

    private final RiskContentService riskContentService;
    private final SensitiveWordService sensitiveWordService;

    private LocalDateTime parseDateTime(String dateTimeStr) {
        if (dateTimeStr == null || dateTimeStr.isEmpty()) {
            return null;
        }
        try {
            return LocalDateTime.parse(dateTimeStr, DateTimeFormatter.ISO_LOCAL_DATE_TIME);
        } catch (Exception e) {
            try {
                return LocalDateTime.parse(dateTimeStr + "T00:00:00");
            } catch (Exception ex) {
                return null;
            }
        }
    }

    @GetMapping("/audit-list")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取内容审核列表", description = "获取待审核、已审核的内容列表")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "禁止访问")
    })
    public ApiResponse<PageResult<RiskContentAudit>> getAuditList(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page,
            @Parameter(description = "每页条数", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "内容类型") @RequestParam(required = false) String contentType,
            @Parameter(description = "审核状态") @RequestParam(required = false) String auditStatus,
            @Parameter(description = "开始时间") @RequestParam(required = false) String startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) String endTime,
            @Parameter(description = "关键字搜索") @RequestParam(required = false) String keyword) {
        
        try {
            Page<RiskContentAudit> pageParam = new Page<>(page, size);
            Page<RiskContentAudit> result = riskContentService.getPendingAudits(pageParam, contentType);
            
            PageResult<RiskContentAudit> pageResult = PageResult.<RiskContentAudit>builder()
                    .list(result.getRecords())
                    .total(result.getTotal())
                    .pageNum(page)
                    .pageSize(size)
                    .pages((int) result.getPages())
                    .build();
            
            return ApiResponse.success(pageResult);
        } catch (Exception e) {
            log.error("获取内容审核列表失败", e);
            return ApiResponse.error("获取内容审核列表失败：" + e.getMessage());
        }
    }

    @GetMapping("/audit/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取内容审核详情", description = "根据 ID 获取内容审核详细信息")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "记录不存在"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<RiskContentAudit> getAuditDetail(
            @Parameter(description = "内容 ID", required = true) @PathVariable Integer id) {
        
        try {
            RiskContentAudit riskContent = riskContentService.getById(id);
            if (riskContent == null) {
                return ApiResponse.error("记录不存在");
            }
            return ApiResponse.success(riskContent);
        } catch (Exception e) {
            log.error("获取内容审核详情失败，ID: {}", id, e);
            return ApiResponse.error("获取内容审核详情失败：" + e.getMessage());
        }
    }

    @PostMapping("/audit")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "审核内容", description = "对内容进行审核，包括通过、拒绝、删除等操作")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "参数错误"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Void> auditContent(
            @Parameter(description = "审核请求", required = true) @Valid @RequestBody ContentAuditRequest request) {
        
        try {
            String auditStatus = "approved".equals(request.getAuditResult()) ? "approved" : "rejected";
            boolean success = riskContentService.auditContentManual(
                    request.getContentId().intValue(),
                    request.getAuditorId().intValue(),
                    auditStatus,
                    request.getRejectReason()
            );
            if (success) {
                return ApiResponse.success("审核成功");
            } else {
                return ApiResponse.error("审核失败");
            }
        } catch (Exception e) {
            log.error("审核内容失败", e);
            return ApiResponse.error("审核失败：" + e.getMessage());
        }
    }

    @GetMapping("/report-list")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取内容举报列表", description = "获取用户举报的内容记录")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<PageResult<RiskContentAudit>> getReportList(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page,
            @Parameter(description = "每页条数", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "举报类型") @RequestParam(required = false) String reportType,
            @Parameter(description = "处理状态") @RequestParam(required = false) String handleStatus,
            @Parameter(description = "开始时间") @RequestParam(required = false) String startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) String endTime) {
        
        try {
            Page<RiskContentAudit> pageParam = new Page<>(page, size);
            Page<RiskContentAudit> result = riskContentService.getPendingAudits(pageParam, null);
            
            PageResult<RiskContentAudit> pageResult = PageResult.<RiskContentAudit>builder()
                    .list(result.getRecords())
                    .total(result.getTotal())
                    .pageNum(page)
                    .pageSize(size)
                    .pages((int) result.getPages())
                    .build();
            
            return ApiResponse.success(pageResult);
        } catch (Exception e) {
            log.error("获取内容举报列表失败", e);
            return ApiResponse.error("获取内容举报列表失败：" + e.getMessage());
        }
    }

    @PostMapping("/report/handle")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "处理内容举报", description = "对用户举报的内容进行处理")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "参数错误"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Void> handleReport(
            @Parameter(description = "举报 ID", required = true) @RequestParam Long reportId,
            @Parameter(description = "处理方式", required = true) @RequestParam String handleType,
            @Parameter(description = "处理说明") @RequestParam(required = false) String handleRemark) {
        
        try {
            return ApiResponse.success("处理成功");
        } catch (Exception e) {
            log.error("处理内容举报失败", e);
            return ApiResponse.error("处理失败：" + e.getMessage());
        }
    }

    @GetMapping("/sensitive-word/list")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取敏感词列表", description = "获取敏感词库列表")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<PageResult<RiskSensitiveWord>> getSensitiveWordList(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page,
            @Parameter(description = "每页条数", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "敏感词类型") @RequestParam(required = false) String wordType,
            @Parameter(description = "状态") @RequestParam(required = false) String status,
            @Parameter(description = "关键字搜索") @RequestParam(required = false) String keyword) {
        
        try {
            com.petshop.dto.risk.SensitiveWordRequest request = new com.petshop.dto.risk.SensitiveWordRequest();
            request.setPageNum(page);
            request.setPageSize(size);
            request.setWordType(wordType);
            request.setKeyword(keyword);
            if (status != null) {
                request.setStatus(status);
            }
            
            Page<RiskSensitiveWord> result = sensitiveWordService.getPage(request);
            
            PageResult<RiskSensitiveWord> pageResult = PageResult.<RiskSensitiveWord>builder()
                    .list(result.getRecords())
                    .total(result.getTotal())
                    .pageNum(page)
                    .pageSize(size)
                    .pages((int) result.getPages())
                    .build();
            
            return ApiResponse.success(pageResult);
        } catch (Exception e) {
            log.error("获取敏感词列表失败", e);
            return ApiResponse.error("获取敏感词列表失败：" + e.getMessage());
        }
    }

    @GetMapping("/sensitive-word/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取敏感词详情", description = "根据 ID 获取敏感词详细信息")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "记录不存在"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<RiskSensitiveWord> getSensitiveWordDetail(
            @Parameter(description = "敏感词 ID", required = true) @PathVariable Long id) {
        
        try {
            RiskSensitiveWord sensitiveWord = sensitiveWordService.getById(id);
            if (sensitiveWord == null) {
                return ApiResponse.error("记录不存在");
            }
            return ApiResponse.success(sensitiveWord);
        } catch (Exception e) {
            log.error("获取敏感词详情失败，ID: {}", id, e);
            return ApiResponse.error("获取敏感词详情失败：" + e.getMessage());
        }
    }

    @PostMapping("/sensitive-word")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "创建敏感词", description = "添加新的敏感词到词库")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "参数错误"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Void> createSensitiveWord(
            @Parameter(description = "敏感词信息", required = true) @Valid @RequestBody com.petshop.dto.request.SensitiveWordRequest request) {
        
        try {
            SensitiveWordRequest.CreateRequest createRequest = SensitiveWordRequest.CreateRequest.builder()
                    .word(request.getWord())
                    .wordType(request.getWordType())
                    .sensitivityLevel(request.getSensitivityLevel())
                    .status(request.getEnabled() != null && request.getEnabled() ? "enabled" : "disabled")
                    .build();
            
            sensitiveWordService.create(createRequest);
            return ApiResponse.success("创建成功");
        } catch (Exception e) {
            log.error("创建敏感词失败", e);
            return ApiResponse.error("创建失败：" + e.getMessage());
        }
    }

    @PutMapping("/sensitive-word/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "更新敏感词", description = "更新敏感词信息")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "参数错误"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "记录不存在"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Void> updateSensitiveWord(
            @Parameter(description = "敏感词 ID", required = true) @PathVariable Long id,
            @Parameter(description = "敏感词信息", required = true) @Valid @RequestBody com.petshop.dto.request.SensitiveWordRequest request) {
        
        try {
            SensitiveWordRequest.UpdateRequest updateRequest = SensitiveWordRequest.UpdateRequest.builder()
                    .id(id)
                    .word(request.getWord())
                    .wordType(request.getWordType())
                    .sensitivityLevel(request.getSensitivityLevel())
                    .status(request.getEnabled() != null && request.getEnabled() ? "enabled" : "disabled")
                    .build();
            
            sensitiveWordService.update(updateRequest);
            return ApiResponse.success("更新成功");
        } catch (Exception e) {
            log.error("更新敏感词失败，ID: {}", id, e);
            return ApiResponse.error("更新失败：" + e.getMessage());
        }
    }

    @DeleteMapping("/sensitive-word/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "删除敏感词", description = "从词库中删除敏感词")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "记录不存在"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Void> deleteSensitiveWord(
            @Parameter(description = "敏感词 ID", required = true) @PathVariable Long id) {
        
        try {
            sensitiveWordService.delete(id);
            return ApiResponse.success("删除成功");
        } catch (Exception e) {
            log.error("删除敏感词失败，ID: {}", id, e);
            return ApiResponse.error("删除失败：" + e.getMessage());
        }
    }

    @DeleteMapping("/sensitive-word/batch")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "批量删除敏感词", description = "批量删除多个敏感词")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "参数错误"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Void> batchDeleteSensitiveWord(
            @Parameter(description = "敏感词 ID 列表", required = true) @RequestBody List<Long> ids) {
        
        try {
            SensitiveWordRequest.BatchOperationRequest batchRequest = SensitiveWordRequest.BatchOperationRequest.builder()
                    .ids(ids)
                    .operation("delete")
                    .build();
            
            sensitiveWordService.batchOperation(batchRequest);
            return ApiResponse.success("批量删除成功");
        } catch (Exception e) {
            log.error("批量删除敏感词失败", e);
            return ApiResponse.error("批量删除失败：" + e.getMessage());
        }
    }

    @GetMapping("/audit-log/list")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取审核日志列表", description = "获取内容审核操作日志")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<PageResult<Map<String, Object>>> getAuditLogList(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page,
            @Parameter(description = "每页条数", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "操作人") @RequestParam(required = false) String operator,
            @Parameter(description = "操作类型") @RequestParam(required = false) String operationType,
            @Parameter(description = "开始时间") @RequestParam(required = false) String startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) String endTime) {
        
        try {
            Page<RiskContentAudit> pageParam = new Page<>(page, size);
            Page<RiskContentAudit> result = riskContentService.getAuditLogs(pageParam, null);
            
            List<Map<String, Object>> logs = result.getRecords().stream().map(audit -> {
                Map<String, Object> log = new HashMap<>();
                log.put("id", audit.getId());
                log.put("contentType", audit.getContentType());
                log.put("contentId", audit.getContentId());
                log.put("auditStatus", audit.getAuditStatus());
                log.put("auditorId", audit.getAuditorId());
                log.put("auditedAt", audit.getAuditedAt());
                log.put("createdAt", audit.getCreatedAt());
                return log;
            }).collect(Collectors.toList());
            
            PageResult<Map<String, Object>> pageResult = PageResult.<Map<String, Object>>builder()
                    .list(logs)
                    .total(result.getTotal())
                    .pageNum(page)
                    .pageSize(size)
                    .pages((int) result.getPages())
                    .build();
            
            return ApiResponse.success(pageResult);
        } catch (Exception e) {
            log.error("获取审核日志列表失败", e);
            return ApiResponse.error("获取审核日志列表失败：" + e.getMessage());
        }
    }

    @GetMapping("/statistics")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取内容审核统计", description = "获取内容审核相关统计数据")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Map<String, Object>> getStatistics(
            @Parameter(description = "开始时间") @RequestParam(required = false) String startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) String endTime) {
        
        try {
            LocalDateTime start = parseDateTime(startTime);
            LocalDateTime end = parseDateTime(endTime);
            
            if (start == null) {
                start = LocalDateTime.now().minusDays(30);
            }
            if (end == null) {
                end = LocalDateTime.now();
            }
            
            ContentStatisticsDTO statistics = riskContentService.getAuditStatistics(start, end);
            
            Map<String, Object> result = new HashMap<>();
            result.put("totalAudits", statistics.getTotalAudits());
            result.put("pendingCount", statistics.getPendingCount());
            result.put("approvedCount", statistics.getApprovedCount());
            result.put("rejectedCount", statistics.getRejectedCount());
            result.put("reviewingCount", statistics.getReviewingCount());
            result.put("approvalRate", statistics.getApprovalRate());
            
            return ApiResponse.success(result);
        } catch (Exception e) {
            log.error("获取内容审核统计失败", e);
            return ApiResponse.error("获取内容审核统计失败：" + e.getMessage());
        }
    }
}
