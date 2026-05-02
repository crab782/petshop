package com.petshop.controller.api.risk;

import com.petshop.dto.request.RiskTransactionHandleRequest;
import com.petshop.dto.request.RiskTransactionQueryRequest;
import com.petshop.dto.response.PageResult;
import com.petshop.entity.risk.RiskTransactionRecord;
import com.petshop.service.risk.RiskTransactionService;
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
 * 交易风控 Controller
 * 处理交易风险、刷单检测、恶意订单等风控相关业务
 */
@Slf4j
@RestController
@RequestMapping("/api/admin/risk/transactions")
@Tag(name = "交易风控管理", description = "交易风险、刷单检测、恶意订单管理 API")
@RequiredArgsConstructor
public class RiskTransactionController {

    private final RiskTransactionService riskTransactionService;

    /**
     * 获取交易风险列表
     */
    @GetMapping("/list")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取交易风险列表", description = "支持分页、筛选、排序")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "禁止访问")
    })
    public ApiResponse<PageResult<RiskTransactionRecord>> getList(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page,
            @Parameter(description = "每页条数", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "风险类型") @RequestParam(required = false) String riskType,
            @Parameter(description = "风险等级") @RequestParam(required = false) String riskLevel,
            @Parameter(description = "处理状态") @RequestParam(required = false) String handleStatus,
            @Parameter(description = "开始时间") @RequestParam(required = false) String startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) String endTime,
            @Parameter(description = "关键字搜索") @RequestParam(required = false) String keyword) {
        
        try {
            RiskTransactionQueryRequest queryRequest = new RiskTransactionQueryRequest();
            queryRequest.setPage(page);
            queryRequest.setSize(size);
            queryRequest.setRiskType(riskType);
            queryRequest.setRiskLevel(riskLevel);
            queryRequest.setHandleStatus(handleStatus);
            queryRequest.setStartTime(startTime);
            queryRequest.setEndTime(endTime);
            queryRequest.setKeyword(keyword);
            
            PageResult<RiskTransactionRecord> result = riskTransactionService.getList(queryRequest);
            return ApiResponse.success(result);
        } catch (Exception e) {
            log.error("获取交易风险列表失败", e);
            return ApiResponse.error("获取交易风险列表失败：" + e.getMessage());
        }
    }

    /**
     * 获取交易风险详情
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取交易风险详情", description = "根据 ID 获取交易风险详细信息")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "记录不存在"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<RiskTransactionRecord> getDetail(
            @Parameter(description = "交易风险 ID", required = true) @PathVariable Long id) {
        
        try {
            RiskTransactionRecord riskTransaction = riskTransactionService.getDetail(id);
            if (riskTransaction == null) {
                return ApiResponse.error("记录不存在");
            }
            return ApiResponse.success(riskTransaction);
        } catch (Exception e) {
            log.error("获取交易风险详情失败，ID: {}", id, e);
            return ApiResponse.error("获取交易风险详情失败：" + e.getMessage());
        }
    }

    /**
     * 处理交易风险
     */
    @PostMapping("/handle")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "处理交易风险", description = "对交易风险进行处理，包括标记为正常、冻结账户、取消订单等")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "参数错误"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Void> handleRisk(
            @Parameter(description = "处理请求", required = true) @Valid @RequestBody RiskTransactionHandleRequest request) {
        
        try {
            riskTransactionService.handleRisk(request.getId(), request.getHandleType(), request.getHandleResult(), request.getHandleRemark(), request.getHandlerId());
            return ApiResponse.success("处理成功");
        } catch (Exception e) {
            log.error("处理交易风险失败", e);
            return ApiResponse.error("处理失败：" + e.getMessage());
        }
    }

    /**
     * 获取刷单检测列表
     */
    @GetMapping("/brush-list")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取刷单检测列表", description = "获取疑似刷单的交易记录")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<PageResult<RiskTransactionRecord>> getBrushList(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page,
            @Parameter(description = "每页条数", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "检测状态") @RequestParam(required = false) String detectStatus,
            @Parameter(description = "开始时间") @RequestParam(required = false) String startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) String endTime) {
        
        try {
            PageResult<RiskTransactionRecord> result = riskTransactionService.getBrushList(page, size, detectStatus, startTime, endTime);
            return ApiResponse.success(result);
        } catch (Exception e) {
            log.error("获取刷单检测列表失败", e);
            return ApiResponse.error("获取刷单检测列表失败：" + e.getMessage());
        }
    }

    /**
     * 获取恶意订单列表
     */
    @GetMapping("/malicious-list")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取恶意订单列表", description = "获取恶意订单记录")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<PageResult<RiskTransactionRecord>> getMaliciousList(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page,
            @Parameter(description = "每页条数", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "恶意类型") @RequestParam(required = false) String maliciousType,
            @Parameter(description = "处理状态") @RequestParam(required = false) String handleStatus) {
        
        try {
            PageResult<RiskTransactionRecord> result = riskTransactionService.getMaliciousList(page, size, maliciousType, handleStatus);
            return ApiResponse.success(result);
        } catch (Exception e) {
            log.error("获取恶意订单列表失败", e);
            return ApiResponse.error("获取恶意订单列表失败：" + e.getMessage());
        }
    }

    /**
     * 获取交易预警列表
     */
    @GetMapping("/warning-list")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取交易预警列表", description = "获取交易预警记录")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<PageResult<RiskTransactionRecord>> getWarningList(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page,
            @Parameter(description = "每页条数", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "预警级别") @RequestParam(required = false) String warningLevel,
            @Parameter(description = "预警类型") @RequestParam(required = false) String warningType) {
        
        try {
            PageResult<RiskTransactionRecord> result = riskTransactionService.getWarningList(page, size, warningLevel, warningType);
            return ApiResponse.success(result);
        } catch (Exception e) {
            log.error("获取交易预警列表失败", e);
            return ApiResponse.error("获取交易预警列表失败：" + e.getMessage());
        }
    }

    /**
     * 获取交易风险统计
     */
    @GetMapping("/statistics")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取交易风险统计", description = "获取交易风险相关统计数据")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Map<String, Object>> getStatistics(
            @Parameter(description = "开始时间") @RequestParam(required = false) String startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) String endTime) {
        
        try {
            Map<String, Object> statistics = riskTransactionService.getStatistics(startTime, endTime);
            return ApiResponse.success(statistics);
        } catch (Exception e) {
            log.error("获取交易风险统计失败", e);
            return ApiResponse.error("获取交易风险统计失败：" + e.getMessage());
        }
    }

    /**
     * 批量处理交易风险
     */
    @PostMapping("/batch-handle")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "批量处理交易风险", description = "批量处理多个交易风险记录")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "参数错误"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Void> batchHandleRisk(
            @Parameter(description = "交易风险 ID 列表", required = true) @RequestBody List<Long> ids,
            @Parameter(description = "处理方式", required = true) @RequestParam String handleType,
            @Parameter(description = "处理说明") @RequestParam(required = false) String handleRemark) {
        
        try {
            riskTransactionService.batchHandleRisk(ids, handleType, handleRemark);
            return ApiResponse.success("批量处理成功");
        } catch (Exception e) {
            log.error("批量处理交易风险失败", e);
            return ApiResponse.error("批量处理失败：" + e.getMessage());
        }
    }
}
