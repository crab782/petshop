package com.petshop.controller.api.risk;

import com.petshop.dto.response.PageResult;
import com.petshop.entity.risk.SecurityEvent;
import com.petshop.entity.risk.LoginLog;
import com.petshop.entity.risk.AttackRecord;
import com.petshop.entity.risk.VulnerabilityRecord;
import com.petshop.service.risk.SecurityEventService;
import com.petshop.service.risk.LoginLogService;
import com.petshop.service.risk.AttackRecordService;
import com.petshop.service.risk.VulnerabilityRecordService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponses;

import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.petshop.dto.response.ApiResponse;

import java.util.List;
import java.util.Map;

/**
 * 安全风控 Controller
 * 处理安全事件管理、登录记录查询、攻击检测拦截、漏洞管理等业务
 */
@Slf4j
@RestController
@RequestMapping("/api/admin/risk/security")
@Tag(name = "安全风控管理", description = "安全事件、登录记录、攻击检测、漏洞管理 API")
@RequiredArgsConstructor
public class RiskSecurityController {

    private final SecurityEventService securityEventService;
    private final LoginLogService loginLogService;
    private final AttackRecordService attackRecordService;
    private final VulnerabilityRecordService vulnerabilityRecordService;

    /**
     * 获取安全事件列表
     */
    @GetMapping("/event/list")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取安全事件列表", description = "获取安全事件记录列表")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "禁止访问")
    })
    public ApiResponse<PageResult<SecurityEvent>> getSecurityEventList(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page,
            @Parameter(description = "每页条数", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "事件类型") @RequestParam(required = false) String eventType,
            @Parameter(description = "事件等级") @RequestParam(required = false) String eventLevel,
            @Parameter(description = "处理状态") @RequestParam(required = false) String handleStatus,
            @Parameter(description = "开始时间") @RequestParam(required = false) String startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) String endTime) {
        
        try {
            PageResult<SecurityEvent> result = securityEventService.getList(page, size, eventType, eventLevel, handleStatus, startTime, endTime);
            return ApiResponse.success(result);
        } catch (Exception e) {
            log.error("获取安全事件列表失败", e);
            return ApiResponse.error("获取安全事件列表失败：" + e.getMessage());
        }
    }

    /**
     * 获取安全事件详情
     */
    @GetMapping("/event/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取安全事件详情", description = "根据 ID 获取安全事件详细信息")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "记录不存在"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<SecurityEvent> getSecurityEventDetail(
            @Parameter(description = "事件 ID", required = true) @PathVariable Long id) {
        
        try {
            SecurityEvent event = securityEventService.getDetail(id);
            if (event == null) {
                return ApiResponse.error("记录不存在");
            }
            return ApiResponse.success(event);
        } catch (Exception e) {
            log.error("获取安全事件详情失败，ID: {}", id, e);
            return ApiResponse.error("获取安全事件详情失败：" + e.getMessage());
        }
    }

    /**
     * 处理安全事件
     */
    @PostMapping("/event/handle")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "处理安全事件", description = "对安全事件进行处理")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "参数错误"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Void> handleSecurityEvent(
            @Parameter(description = "事件 ID", required = true) @RequestParam Long id,
            @Parameter(description = "处理方式", required = true) @RequestParam String handleType,
            @Parameter(description = "处理说明") @RequestParam(required = false) String handleRemark) {
        
        try {
            securityEventService.handleSecurityEvent(id, handleType, handleRemark);
            return ApiResponse.success("处理成功");
        } catch (Exception e) {
            log.error("处理安全事件失败", e);
            return ApiResponse.error("处理失败：" + e.getMessage());
        }
    }

    /**
     * 获取登录记录列表
     */
    @GetMapping("/login-log/list")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取登录记录列表", description = "获取用户登录日志记录")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<PageResult<LoginLog>> getLoginLogList(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page,
            @Parameter(description = "每页条数", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "用户 ID") @RequestParam(required = false) Long userId,
            @Parameter(description = "用户名") @RequestParam(required = false) String username,
            @Parameter(description = "登录状态") @RequestParam(required = false) String loginStatus,
            @Parameter(description = "开始时间") @RequestParam(required = false) String startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) String endTime,
            @Parameter(description = "IP 地址") @RequestParam(required = false) String ipAddress) {
        
        try {
            PageResult<LoginLog> result = loginLogService.getList(page, size, userId, username, loginStatus, startTime, endTime, ipAddress);
            return ApiResponse.success(result);
        } catch (Exception e) {
            log.error("获取登录记录列表失败", e);
            return ApiResponse.error("获取登录记录列表失败：" + e.getMessage());
        }
    }

    /**
     * 获取异常登录记录列表
     */
    @GetMapping("/login-log/abnormal-list")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取异常登录记录列表", description = "获取异常登录记录，如频繁失败、异地登录等")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<PageResult<LoginLog>> getAbnormalLoginLogList(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page,
            @Parameter(description = "每页条数", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "异常类型") @RequestParam(required = false) String abnormalType,
            @Parameter(description = "开始时间") @RequestParam(required = false) String startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) String endTime) {
        
        try {
            PageResult<LoginLog> result = loginLogService.getAbnormalList(page, size, abnormalType, startTime, endTime);
            return ApiResponse.success(result);
        } catch (Exception e) {
            log.error("获取异常登录记录列表失败", e);
            return ApiResponse.error("获取异常登录记录列表失败：" + e.getMessage());
        }
    }

    /**
     * 获取攻击记录列表
     */
    @GetMapping("/attack/list")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取攻击记录列表", description = "获取系统攻击检测记录")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<PageResult<AttackRecord>> getAttackRecordList(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page,
            @Parameter(description = "每页条数", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "攻击类型") @RequestParam(required = false) String attackType,
            @Parameter(description = "拦截状态") @RequestParam(required = false) String interceptStatus,
            @Parameter(description = "风险等级") @RequestParam(required = false) String riskLevel,
            @Parameter(description = "开始时间") @RequestParam(required = false) String startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) String endTime) {
        
        try {
            PageResult<AttackRecord> result = attackRecordService.getList(page, size, attackType, interceptStatus, riskLevel, startTime, endTime);
            return ApiResponse.success(result);
        } catch (Exception e) {
            log.error("获取攻击记录列表失败", e);
            return ApiResponse.error("获取攻击记录列表失败：" + e.getMessage());
        }
    }

    /**
     * 获取攻击记录详情
     */
    @GetMapping("/attack/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取攻击记录详情", description = "根据 ID 获取攻击记录详细信息")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "记录不存在"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<AttackRecord> getAttackRecordDetail(
            @Parameter(description = "攻击记录 ID", required = true) @PathVariable Long id) {
        
        try {
            AttackRecord attackRecord = attackRecordService.getDetail(id);
            if (attackRecord == null) {
                return ApiResponse.error("记录不存在");
            }
            return ApiResponse.success(attackRecord);
        } catch (Exception e) {
            log.error("获取攻击记录详情失败，ID: {}", id, e);
            return ApiResponse.error("获取攻击记录详情失败：" + e.getMessage());
        }
    }

    /**
     * 添加 IP 黑名单
     */
    @PostMapping("/attack/block-ip")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "添加 IP 黑名单", description = "将攻击 IP 添加到黑名单")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "参数错误"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Void> blockIp(
            @Parameter(description = "IP 地址", required = true) @RequestParam String ipAddress,
            @Parameter(description = "封禁时长（分钟）", required = true) @RequestParam Integer blockDuration,
            @Parameter(description = "封禁原因") @RequestParam(required = false) String reason) {
        
        try {
            attackRecordService.blockIp(ipAddress, blockDuration, reason);
            return ApiResponse.success("添加成功");
        } catch (Exception e) {
            log.error("添加 IP 黑名单失败", e);
            return ApiResponse.error("添加失败：" + e.getMessage());
        }
    }

    /**
     * 获取漏洞记录列表
     */
    @GetMapping("/vulnerability/list")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取漏洞记录列表", description = "获取系统漏洞扫描记录")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<PageResult<VulnerabilityRecord>> getVulnerabilityRecordList(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page,
            @Parameter(description = "每页条数", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "漏洞等级") @RequestParam(required = false) String severityLevel,
            @Parameter(description = "修复状态") @RequestParam(required = false) String fixStatus,
            @Parameter(description = "漏洞类型") @RequestParam(required = false) String vulnerabilityType) {
        
        try {
            PageResult<VulnerabilityRecord> result = vulnerabilityRecordService.getList(page, size, severityLevel, fixStatus, vulnerabilityType);
            return ApiResponse.success(result);
        } catch (Exception e) {
            log.error("获取漏洞记录列表失败", e);
            return ApiResponse.error("获取漏洞记录列表失败：" + e.getMessage());
        }
    }

    /**
     * 获取漏洞记录详情
     */
    @GetMapping("/vulnerability/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取漏洞记录详情", description = "根据 ID 获取漏洞记录详细信息")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "记录不存在"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<VulnerabilityRecord> getVulnerabilityRecordDetail(
            @Parameter(description = "漏洞 ID", required = true) @PathVariable Long id) {
        
        try {
            VulnerabilityRecord vulnerability = vulnerabilityRecordService.getDetail(id);
            if (vulnerability == null) {
                return ApiResponse.error("记录不存在");
            }
            return ApiResponse.success(vulnerability);
        } catch (Exception e) {
            log.error("获取漏洞记录详情失败，ID: {}", id, e);
            return ApiResponse.error("获取漏洞记录详情失败：" + e.getMessage());
        }
    }

    /**
     * 更新漏洞修复状态
     */
    @PostMapping("/vulnerability/fix")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "更新漏洞修复状态", description = "更新漏洞的修复状态")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "参数错误"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Void> fixVulnerability(
            @Parameter(description = "漏洞 ID", required = true) @RequestParam Long id,
            @Parameter(description = "修复状态", required = true) @RequestParam String fixStatus,
            @Parameter(description = "修复说明") @RequestParam(required = false) String fixRemark) {
        
        try {
            vulnerabilityRecordService.fixVulnerability(id, fixStatus, fixRemark);
            return ApiResponse.success("更新成功");
        } catch (Exception e) {
            log.error("更新漏洞修复状态失败", e);
            return ApiResponse.error("更新失败：" + e.getMessage());
        }
    }

    /**
     * 执行漏洞扫描
     */
    @PostMapping("/vulnerability/scan")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "执行漏洞扫描", description = "手动执行系统漏洞扫描")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "参数错误"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Void> executeVulnerabilityScan(
            @Parameter(description = "扫描类型", required = true) @RequestParam String scanType,
            @Parameter(description = "扫描范围") @RequestParam(required = false) String scanScope) {
        
        try {
            vulnerabilityRecordService.executeVulnerabilityScan(scanType, scanScope);
            return ApiResponse.success("扫描已启动");
        } catch (Exception e) {
            log.error("执行漏洞扫描失败", e);
            return ApiResponse.error("扫描失败：" + e.getMessage());
        }
    }

    /**
     * 获取安全统计
     */
    @GetMapping("/statistics")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取安全统计", description = "获取安全相关统计数据")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Map<String, Object>> getStatistics(
            @Parameter(description = "开始时间") @RequestParam(required = false) String startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) String endTime) {
        
        try {
            Map<String, Object> statistics = securityEventService.getStatistics(startTime, endTime);
            return ApiResponse.success(statistics);
        } catch (Exception e) {
            log.error("获取安全统计失败", e);
            return ApiResponse.error("获取安全统计失败：" + e.getMessage());
        }
    }

    /**
     * 批量处理安全事件
     */
    @PostMapping("/event/batch-handle")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "批量处理安全事件", description = "批量处理多个安全事件")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "参数错误"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Void> batchHandleSecurityEvent(
            @Parameter(description = "事件 ID 列表", required = true) @RequestBody List<Long> ids,
            @Parameter(description = "处理方式", required = true) @RequestParam String handleType,
            @Parameter(description = "处理说明") @RequestParam(required = false) String handleRemark) {
        
        try {
            securityEventService.batchHandleSecurityEvent(ids, handleType, handleRemark);
            return ApiResponse.success("批量处理成功");
        } catch (Exception e) {
            log.error("批量处理安全事件失败", e);
            return ApiResponse.error("批量处理失败：" + e.getMessage());
        }
    }
}
