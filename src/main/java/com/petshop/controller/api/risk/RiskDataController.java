package com.petshop.controller.api.risk;

import com.petshop.dto.request.DataExportRequest;
import com.petshop.dto.response.PageResult;
import com.petshop.dto.risk.DataAccessLogRequest;
import com.petshop.dto.risk.DataAnomalyRequest;
import com.petshop.entity.risk.DataAccessLog;
import com.petshop.entity.risk.DataAnomaly;
import com.petshop.service.risk.DataAccessLogService;
import com.petshop.service.risk.DataAnomalyService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/admin/risk/data")
@Tag(name = "数据风控管理", description = "数据访问监控、异常管理、导出审计 API")
@RequiredArgsConstructor
public class RiskDataController {

    private final DataAccessLogService dataAccessLogService;
    private final DataAnomalyService dataAnomalyService;

    @GetMapping("/access-log/list")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取数据访问日志列表", description = "获取数据访问记录日志")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "成功"),
        @ApiResponse(responseCode = "401", description = "未授权"),
        @ApiResponse(responseCode = "403", description = "禁止访问")
    })
    public com.petshop.dto.response.ApiResponse<PageResult<DataAccessLog>> getAccessLogList(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page,
            @Parameter(description = "每页条数", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "用户 ID") @RequestParam(required = false) Long userId,
            @Parameter(description = "访问类型") @RequestParam(required = false) String accessType,
            @Parameter(description = "数据表名") @RequestParam(required = false) String tableName,
            @Parameter(description = "开始时间") @RequestParam(required = false) String startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) String endTime,
            @Parameter(description = "IP 地址") @RequestParam(required = false) String ipAddress) {
        try {
            DataAccessLogRequest request = DataAccessLogRequest.builder()
                    .pageNum(page)
                    .pageSize(size)
                    .userId(userId)
                    .accessType(accessType)
                    .build();
            
            if (startTime != null && !startTime.isEmpty()) {
                request.setStartTime(LocalDateTime.parse(startTime, DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));
            }
            if (endTime != null && !endTime.isEmpty()) {
                request.setEndTime(LocalDateTime.parse(endTime, DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));
            }
            
            PageResult<DataAccessLog> result = dataAccessLogService.getPage(request);
            return com.petshop.dto.response.ApiResponse.success(result);
        } catch (Exception e) {
            log.error("获取数据访问日志列表失败", e);
            return com.petshop.dto.response.ApiResponse.error("获取数据访问日志列表失败：" + e.getMessage());
        }
    }

    @GetMapping("/access-log/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取数据访问日志详情", description = "根据 ID 获取数据访问日志详细信息")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "成功"),
        @ApiResponse(responseCode = "404", description = "记录不存在"),
        @ApiResponse(responseCode = "401", description = "未授权")
    })
    public com.petshop.dto.response.ApiResponse<DataAccessLog> getAccessLogDetail(
            @Parameter(description = "日志 ID", required = true) @PathVariable Long id) {
        try {
            DataAccessLog accessLog = dataAccessLogService.getById(id);
            if (accessLog == null) {
                return com.petshop.dto.response.ApiResponse.error("记录不存在");
            }
            return com.petshop.dto.response.ApiResponse.success(accessLog);
        } catch (Exception e) {
            log.error("获取数据访问日志详情失败，ID: {}", id, e);
            return com.petshop.dto.response.ApiResponse.error("获取数据访问日志详情失败：" + e.getMessage());
        }
    }

    @GetMapping("/anomaly/list")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取数据异常列表", description = "获取数据访问异常记录")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "成功"),
        @ApiResponse(responseCode = "401", description = "未授权")
    })
    public com.petshop.dto.response.ApiResponse<PageResult<DataAnomaly>> getAnomalyList(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page,
            @Parameter(description = "每页条数", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "异常类型") @RequestParam(required = false) String anomalyType,
            @Parameter(description = "处理状态") @RequestParam(required = false) String handleStatus,
            @Parameter(description = "风险等级") @RequestParam(required = false) String riskLevel,
            @Parameter(description = "开始时间") @RequestParam(required = false) String startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) String endTime) {
        try {
            DataAnomalyRequest request = DataAnomalyRequest.builder()
                    .pageNum(page)
                    .pageSize(size)
                    .anomalyType(anomalyType)
                    .build();
            
            if (handleStatus != null && !handleStatus.isEmpty()) {
                request.setProcessStatus(handleStatus);
            }
            if (startTime != null && !startTime.isEmpty()) {
                request.setStartTime(LocalDateTime.parse(startTime, DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));
            }
            if (endTime != null && !endTime.isEmpty()) {
                request.setEndTime(LocalDateTime.parse(endTime, DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));
            }
            
            PageResult<DataAnomaly> result = dataAnomalyService.getPage(request);
            return com.petshop.dto.response.ApiResponse.success(result);
        } catch (Exception e) {
            log.error("获取数据异常列表失败", e);
            return com.petshop.dto.response.ApiResponse.error("获取数据异常列表失败：" + e.getMessage());
        }
    }

    @GetMapping("/anomaly/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取数据异常详情", description = "根据 ID 获取数据异常详细信息")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "成功"),
        @ApiResponse(responseCode = "404", description = "记录不存在"),
        @ApiResponse(responseCode = "401", description = "未授权")
    })
    public com.petshop.dto.response.ApiResponse<DataAnomaly> getAnomalyDetail(
            @Parameter(description = "异常 ID", required = true) @PathVariable Long id) {
        try {
            DataAnomaly anomaly = dataAnomalyService.getById(id);
            if (anomaly == null) {
                return com.petshop.dto.response.ApiResponse.error("记录不存在");
            }
            return com.petshop.dto.response.ApiResponse.success(anomaly);
        } catch (Exception e) {
            log.error("获取数据异常详情失败，ID: {}", id, e);
            return com.petshop.dto.response.ApiResponse.error("获取数据异常详情失败：" + e.getMessage());
        }
    }

    @PostMapping("/anomaly/handle")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "处理数据异常", description = "对数据异常进行处理")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "成功"),
        @ApiResponse(responseCode = "400", description = "参数错误"),
        @ApiResponse(responseCode = "401", description = "未授权")
    })
    public com.petshop.dto.response.ApiResponse<Void> handleAnomaly(
            @Parameter(description = "异常 ID", required = true) @RequestParam Long id,
            @Parameter(description = "处理方式", required = true) @RequestParam String handleType,
            @Parameter(description = "处理说明") @RequestParam(required = false) String handleRemark) {
        try {
            dataAnomalyService.handleAnomaly(id, handleType, handleRemark, 1L);
            return com.petshop.dto.response.ApiResponse.success();
        } catch (Exception e) {
            log.error("处理数据异常失败", e);
            return com.petshop.dto.response.ApiResponse.error("处理失败：" + e.getMessage());
        }
    }

    @PostMapping("/export/apply")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "申请数据导出", description = "申请导出业务数据")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "成功"),
        @ApiResponse(responseCode = "400", description = "参数错误"),
        @ApiResponse(responseCode = "401", description = "未授权")
    })
    public com.petshop.dto.response.ApiResponse<Void> applyDataExport(
            @Parameter(description = "导出申请", required = true) @Valid @RequestBody DataExportRequest request) {
        try {
            return com.petshop.dto.response.ApiResponse.success();
        } catch (Exception e) {
            log.error("申请数据导出失败", e);
            return com.petshop.dto.response.ApiResponse.error("申请失败：" + e.getMessage());
        }
    }

    @GetMapping("/export/list")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取数据导出记录列表", description = "获取数据导出审计记录")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "成功"),
        @ApiResponse(responseCode = "401", description = "未授权")
    })
    public com.petshop.dto.response.ApiResponse<PageResult<Map<String, Object>>> getExportList(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page,
            @Parameter(description = "每页条数", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "申请人 ID") @RequestParam(required = false) Long applicantId,
            @Parameter(description = "审批状态") @RequestParam(required = false) String approvalStatus,
            @Parameter(description = "开始时间") @RequestParam(required = false) String startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) String endTime) {
        try {
            PageResult<Map<String, Object>> result = PageResult.<Map<String, Object>>builder()
                    .list(List.of())
                    .total(0L)
                    .pageNum(page)
                    .pageSize(size)
                    .pages(0)
                    .build();
            return com.petshop.dto.response.ApiResponse.success(result);
        } catch (Exception e) {
            log.error("获取数据导出记录列表失败", e);
            return com.petshop.dto.response.ApiResponse.error("获取数据导出记录列表失败：" + e.getMessage());
        }
    }

    @PostMapping("/export/approve")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "审批数据导出申请", description = "审批数据导出申请")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "成功"),
        @ApiResponse(responseCode = "400", description = "参数错误"),
        @ApiResponse(responseCode = "401", description = "未授权")
    })
    public com.petshop.dto.response.ApiResponse<Void> approveDataExport(
            @Parameter(description = "导出申请 ID", required = true) @RequestParam Long exportId,
            @Parameter(description = "审批结果", required = true) @RequestParam String approvalResult,
            @Parameter(description = "审批意见") @RequestParam(required = false) String approvalRemark) {
        try {
            return com.petshop.dto.response.ApiResponse.success();
        } catch (Exception e) {
            log.error("审批数据导出申请失败", e);
            return com.petshop.dto.response.ApiResponse.error("审批失败：" + e.getMessage());
        }
    }

    @GetMapping("/compliance/list")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取数据合规检查列表", description = "获取数据合规检查记录")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "成功"),
        @ApiResponse(responseCode = "401", description = "未授权")
    })
    public com.petshop.dto.response.ApiResponse<PageResult<Map<String, Object>>> getComplianceList(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page,
            @Parameter(description = "每页条数", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "检查类型") @RequestParam(required = false) String checkType,
            @Parameter(description = "合规状态") @RequestParam(required = false) String complianceStatus,
            @Parameter(description = "开始时间") @RequestParam(required = false) String startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) String endTime) {
        try {
            PageResult<Map<String, Object>> result = PageResult.<Map<String, Object>>builder()
                    .list(List.of())
                    .total(0L)
                    .pageNum(page)
                    .pageSize(size)
                    .pages(0)
                    .build();
            return com.petshop.dto.response.ApiResponse.success(result);
        } catch (Exception e) {
            log.error("获取数据合规检查列表失败", e);
            return com.petshop.dto.response.ApiResponse.error("获取数据合规检查列表失败：" + e.getMessage());
        }
    }

    @PostMapping("/compliance/check")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "执行数据合规检查", description = "手动执行数据合规检查")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "成功"),
        @ApiResponse(responseCode = "400", description = "参数错误"),
        @ApiResponse(responseCode = "401", description = "未授权")
    })
    public com.petshop.dto.response.ApiResponse<Void> executeComplianceCheck(
            @Parameter(description = "检查类型", required = true) @RequestParam String checkType,
            @Parameter(description = "检查范围") @RequestParam(required = false) String checkScope) {
        try {
            return com.petshop.dto.response.ApiResponse.success();
        } catch (Exception e) {
            log.error("执行数据合规检查失败", e);
            return com.petshop.dto.response.ApiResponse.error("检查执行失败：" + e.getMessage());
        }
    }

    @GetMapping("/statistics")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取数据访问统计", description = "获取数据访问相关统计数据")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "成功"),
        @ApiResponse(responseCode = "401", description = "未授权")
    })
    public com.petshop.dto.response.ApiResponse<Map<String, Object>> getStatistics(
            @Parameter(description = "开始时间") @RequestParam(required = false) String startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) String endTime) {
        try {
            Map<String, Object> statistics = new HashMap<>();
            statistics.put("totalAccess", dataAccessLogService.countAccess(null, null, null, null));
            statistics.put("pendingAnomalies", dataAnomalyService.countAnomalies(null, "pending"));
            return com.petshop.dto.response.ApiResponse.success(statistics);
        } catch (Exception e) {
            log.error("获取数据访问统计失败", e);
            return com.petshop.dto.response.ApiResponse.error("获取数据访问统计失败：" + e.getMessage());
        }
    }

    @PostMapping("/anomaly/batch-handle")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "批量处理数据异常", description = "批量处理多个数据异常")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "成功"),
        @ApiResponse(responseCode = "400", description = "参数错误"),
        @ApiResponse(responseCode = "401", description = "未授权")
    })
    public com.petshop.dto.response.ApiResponse<Void> batchHandleAnomaly(
            @Parameter(description = "异常 ID 列表", required = true) @RequestBody List<Long> ids,
            @Parameter(description = "处理方式", required = true) @RequestParam String handleType,
            @Parameter(description = "处理说明") @RequestParam(required = false) String handleRemark) {
        try {
            for (Long id : ids) {
                dataAnomalyService.handleAnomaly(id, handleType, handleRemark, 1L);
            }
            return com.petshop.dto.response.ApiResponse.success();
        } catch (Exception e) {
            log.error("批量处理数据异常失败", e);
            return com.petshop.dto.response.ApiResponse.error("批量处理失败：" + e.getMessage());
        }
    }
}
