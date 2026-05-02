package com.petshop.controller.api.risk;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.request.ContentAuditRequest;
import com.petshop.dto.risk.SensitiveWordRequest;
import com.petshop.dto.response.PageResult;
import com.petshop.entity.risk.RiskContent;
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

import java.util.List;
import java.util.Map;

/**
 * 内容风控 Controller
 * 处理内容审核、敏感词管理、内容举报等业务
 */
@Slf4j
@RestController
@RequestMapping("/api/admin/risk/content")
@Tag(name = "内容风控管理", description = "内容审核、敏感词、举报管理 API")
@RequiredArgsConstructor
public class RiskContentController {

    private final RiskContentService riskContentService;
    private final SensitiveWordService sensitiveWordService;

    /**
     * 获取内容审核列表
     */
    @GetMapping("/audit-list")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取内容审核列表", description = "获取待审核、已审核的内容列表")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "禁止访问")
    })
    public ApiResponse<PageResult<RiskContent>> getAuditList(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page,
            @Parameter(description = "每页条数", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "内容类型") @RequestParam(required = false) String contentType,
            @Parameter(description = "审核状态") @RequestParam(required = false) String auditStatus,
            @Parameter(description = "开始时间") @RequestParam(required = false) String startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) String endTime,
            @Parameter(description = "关键字搜索") @RequestParam(required = false) String keyword) {
        
        try {
            PageResult<RiskContent> result = riskContentService.getAuditList(page, size, contentType, auditStatus, startTime, endTime, keyword);
            return ApiResponse.success(result);
        } catch (Exception e) {
            log.error("获取内容审核列表失败", e);
            return ApiResponse.error("获取内容审核列表失败：" + e.getMessage());
        }
    }

    /**
     * 获取内容审核详情
     */
    @GetMapping("/audit/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取内容审核详情", description = "根据 ID 获取内容审核详细信息")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "记录不存在"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<RiskContent> getAuditDetail(
            @Parameter(description = "内容 ID", required = true) @PathVariable Long id) {
        
        try {
            RiskContent riskContent = riskContentService.getAuditDetail(id);
            if (riskContent == null) {
                return ApiResponse.error("记录不存在");
            }
            return ApiResponse.success(riskContent);
        } catch (Exception e) {
            log.error("获取内容审核详情失败，ID: {}", id, e);
            return ApiResponse.error("获取内容审核详情失败：" + e.getMessage());
        }
    }

    /**
     * 审核内容
     */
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
            riskContentService.auditContent(request);
            return ApiResponse.success("审核成功");
        } catch (Exception e) {
            log.error("审核内容失败", e);
            return ApiResponse.error("审核失败：" + e.getMessage());
        }
    }

    /**
     * 获取内容举报列表
     */
    @GetMapping("/report-list")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取内容举报列表", description = "获取用户举报的内容记录")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<PageResult<RiskContent>> getReportList(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page,
            @Parameter(description = "每页条数", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "举报类型") @RequestParam(required = false) String reportType,
            @Parameter(description = "处理状态") @RequestParam(required = false) String handleStatus,
            @Parameter(description = "开始时间") @RequestParam(required = false) String startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) String endTime) {
        
        try {
            PageResult<RiskContent> result = riskContentService.getReportList(page, size, reportType, handleStatus, startTime, endTime);
            return ApiResponse.success(result);
        } catch (Exception e) {
            log.error("获取内容举报列表失败", e);
            return ApiResponse.error("获取内容举报列表失败：" + e.getMessage());
        }
    }

    /**
     * 处理内容举报
     */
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
            riskContentService.handleReport(reportId, handleType, handleRemark);
            return ApiResponse.success("处理成功");
        } catch (Exception e) {
            log.error("处理内容举报失败", e);
            return ApiResponse.error("处理失败：" + e.getMessage());
        }
    }

    /**
     * 获取敏感词列表
     */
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
            SensitiveWordRequest request = new SensitiveWordRequest();
            request.setPageNum(page);
            request.setPageSize(size);
            request.setWordType(wordType);
            request.setStatus(status);
            request.setKeyword(keyword);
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

    /**
     * 获取敏感词详情
     */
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

    /**
     * 创建敏感词
     */
    @PostMapping("/sensitive-word")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "创建敏感词", description = "添加新的敏感词到词库")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "参数错误"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Void> createSensitiveWord(
            @Parameter(description = "敏感词信息", required = true) @Valid @RequestBody SensitiveWordRequest.CreateRequest request) {
        
        try {
            sensitiveWordService.create(request);
            return ApiResponse.success("创建成功");
        } catch (Exception e) {
            log.error("创建敏感词失败", e);
            return ApiResponse.error("创建失败：" + e.getMessage());
        }
    }

    /**
     * 更新敏感词
     */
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
            @Parameter(description = "敏感词信息", required = true) @Valid @RequestBody SensitiveWordRequest.UpdateRequest request) {
        
        try {
            // 设置 ID 到 request 中
            SensitiveWordRequest.UpdateRequest updateRequest = request;
            updateRequest.setId(id);
            sensitiveWordService.update(updateRequest);
            return ApiResponse.success("更新成功");
        } catch (Exception e) {
            log.error("更新敏感词失败，ID: {}", id, e);
            return ApiResponse.error("更新失败：" + e.getMessage());
        }
    }

    /**
     * 删除敏感词
     */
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

    /**
     * 批量删除敏感词
     */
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
            SensitiveWordRequest.BatchOperationRequest request = new SensitiveWordRequest.BatchOperationRequest();
            request.setIds(ids);
            request.setOperation("delete");
            sensitiveWordService.batchOperation(request);
            return ApiResponse.success("批量删除成功");
        } catch (Exception e) {
            log.error("批量删除敏感词失败", e);
            return ApiResponse.error("批量删除失败：" + e.getMessage());
        }
    }

    /**
     * 获取审核日志列表
     */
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
            PageResult<Map<String, Object>> result = riskContentService.getAuditLogList(page, size, operator, operationType, startTime, endTime);
            return ApiResponse.success(result);
        } catch (Exception e) {
            log.error("获取审核日志列表失败", e);
            return ApiResponse.error("获取审核日志列表失败：" + e.getMessage());
        }
    }

    /**
     * 获取内容审核统计
     */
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
            Map<String, Object> statistics = riskContentService.getStatistics(startTime, endTime);
            return ApiResponse.success(statistics);
        } catch (Exception e) {
            log.error("获取内容审核统计失败", e);
            return ApiResponse.error("获取内容审核统计失败：" + e.getMessage());
        }
    }
}
