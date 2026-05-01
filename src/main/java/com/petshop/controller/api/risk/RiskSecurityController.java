package com.petshop.controller.api.risk;

import com.petshop.dto.response.PageResult;
import com.petshop.dto.risk.SecurityEventRequest;
import com.petshop.dto.risk.LoginRecordRequest;
import com.petshop.dto.risk.AttackRecordRequest;
import com.petshop.dto.risk.VulnerabilityRecordRequest;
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
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.petshop.dto.response.ApiResponse;

import java.time.LocalDateTime;
import java.util.List;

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

    @GetMapping("/event/list")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取安全事件列表", description = "获取安全事件记录列表")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "禁止访问")
    })
    public ApiResponse<PageResult<SecurityEvent>> getSecurityEventList(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer pageNum,
            @Parameter(description = "每页条数", example = "10") @RequestParam(defaultValue = "10") Integer pageSize,
            @Parameter(description = "事件类型") @RequestParam(required = false) String eventType,
            @Parameter(description = "事件等级") @RequestParam(required = false) String eventLevel,
            @Parameter(description = "事件状态") @RequestParam(required = false) String eventStatus,
            @Parameter(description = "开始时间") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime endTime) {
        
        try {
            SecurityEventRequest request = SecurityEventRequest.builder()
                    .pageNum(pageNum)
                    .pageSize(pageSize)
                    .eventType(eventType)
                    .eventLevel(eventLevel)
                    .eventStatus(eventStatus)
                    .startTime(startTime)
                    .endTime(endTime)
                    .build();
            PageResult<SecurityEvent> result = securityEventService.getPage(request);
            return ApiResponse.success(result);
        } catch (Exception e) {
            log.error("获取安全事件列表失败", e);
            return ApiResponse.error("获取安全事件列表失败：" + e.getMessage());
        }
    }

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
            SecurityEvent event = securityEventService.getById(id);
            if (event == null) {
                return ApiResponse.error("记录不存在");
            }
            return ApiResponse.success(event);
        } catch (Exception e) {
            log.error("获取安全事件详情失败，ID: {}", id, e);
            return ApiResponse.error("获取安全事件详情失败：" + e.getMessage());
        }
    }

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
            @Parameter(description = "处理结果", required = true) @RequestParam String handleResult) {
        
        try {
            securityEventService.handleEvent(id, handleResult);
            return ApiResponse.success("处理成功");
        } catch (Exception e) {
            log.error("处理安全事件失败", e);
            return ApiResponse.error("处理失败：" + e.getMessage());
        }
    }

    @GetMapping("/login-log/list")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取登录记录列表", description = "获取用户登录日志记录")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<PageResult<LoginLog>> getLoginLogList(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer pageNum,
            @Parameter(description = "每页条数", example = "10") @RequestParam(defaultValue = "10") Integer pageSize,
            @Parameter(description = "用户 ID") @RequestParam(required = false) Long userId,
            @Parameter(description = "登录状态") @RequestParam(required = false) String loginStatus,
            @Parameter(description = "开始时间") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime endTime) {
        
        try {
            LoginRecordRequest request = LoginRecordRequest.builder()
                    .pageNum(pageNum)
                    .pageSize(pageSize)
                    .userId(userId)
                    .loginStatus(loginStatus)
                    .startTime(startTime)
                    .endTime(endTime)
                    .build();
            PageResult<LoginLog> result = loginLogService.getPage(request);
            return ApiResponse.success(result);
        } catch (Exception e) {
            log.error("获取登录记录列表失败", e);
            return ApiResponse.error("获取登录记录列表失败：" + e.getMessage());
        }
    }

    @GetMapping("/attack/list")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取攻击记录列表", description = "获取系统攻击检测记录")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<PageResult<AttackRecord>> getAttackRecordList(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer pageNum,
            @Parameter(description = "每页条数", example = "10") @RequestParam(defaultValue = "10") Integer pageSize,
            @Parameter(description = "攻击类型") @RequestParam(required = false) String attackType,
            @Parameter(description = "拦截状态") @RequestParam(required = false) String interceptStatus,
            @Parameter(description = "攻击级别") @RequestParam(required = false) String attackLevel,
            @Parameter(description = "开始时间") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime endTime) {
        
        try {
            AttackRecordRequest request = AttackRecordRequest.builder()
                    .pageNum(pageNum)
                    .pageSize(pageSize)
                    .attackType(attackType)
                    .interceptStatus(interceptStatus)
                    .attackLevel(attackLevel)
                    .startTime(startTime)
                    .endTime(endTime)
                    .build();
            PageResult<AttackRecord> result = attackRecordService.getPage(request);
            return ApiResponse.success(result);
        } catch (Exception e) {
            log.error("获取攻击记录列表失败", e);
            return ApiResponse.error("获取攻击记录列表失败：" + e.getMessage());
        }
    }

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
            AttackRecord attackRecord = attackRecordService.getById(id);
            if (attackRecord == null) {
                return ApiResponse.error("记录不存在");
            }
            return ApiResponse.success(attackRecord);
        } catch (Exception e) {
            log.error("获取攻击记录详情失败，ID: {}", id, e);
            return ApiResponse.error("获取攻击记录详情失败：" + e.getMessage());
        }
    }

    @PostMapping("/attack/block-ip")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "添加 IP 黑名单", description = "将攻击 IP 添加到黑名单")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "参数错误"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Void> blockIp(
            @Parameter(description = "IP 地址", required = true) @RequestParam String ip,
            @Parameter(description = "封禁原因") @RequestParam(required = false) String reason) {
        
        try {
            attackRecordService.blockIp(ip, reason);
            return ApiResponse.success("添加成功");
        } catch (Exception e) {
            log.error("添加 IP 黑名单失败", e);
            return ApiResponse.error("添加失败：" + e.getMessage());
        }
    }

    @PostMapping("/attack/unblock-ip")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "移除 IP 黑名单", description = "将 IP 从黑名单移除")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "参数错误"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Void> unblockIp(
            @Parameter(description = "IP 地址", required = true) @RequestParam String ip) {
        
        try {
            attackRecordService.unblockIp(ip);
            return ApiResponse.success("移除成功");
        } catch (Exception e) {
            log.error("移除 IP 黑名单失败", e);
            return ApiResponse.error("移除失败：" + e.getMessage());
        }
    }

    @GetMapping("/vulnerability/list")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取漏洞记录列表", description = "获取系统漏洞扫描记录")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<PageResult<VulnerabilityRecord>> getVulnerabilityRecordList(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer pageNum,
            @Parameter(description = "每页条数", example = "10") @RequestParam(defaultValue = "10") Integer pageSize,
            @Parameter(description = "漏洞等级") @RequestParam(required = false) String severityLevel,
            @Parameter(description = "修复状态") @RequestParam(required = false) String fixStatus,
            @Parameter(description = "漏洞类型") @RequestParam(required = false) String vulnerabilityType) {
        
        try {
            VulnerabilityRecordRequest request = VulnerabilityRecordRequest.builder()
                    .pageNum(pageNum)
                    .pageSize(pageSize)
                    .severityLevel(severityLevel)
                    .fixStatus(fixStatus)
                    .vulnerabilityType(vulnerabilityType)
                    .build();
            PageResult<VulnerabilityRecord> result = vulnerabilityRecordService.getPage(request);
            return ApiResponse.success(result);
        } catch (Exception e) {
            log.error("获取漏洞记录列表失败", e);
            return ApiResponse.error("获取漏洞记录列表失败：" + e.getMessage());
        }
    }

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
            VulnerabilityRecord vulnerability = vulnerabilityRecordService.getById(id);
            if (vulnerability == null) {
                return ApiResponse.error("记录不存在");
            }
            return ApiResponse.success(vulnerability);
        } catch (Exception e) {
            log.error("获取漏洞记录详情失败，ID: {}", id, e);
            return ApiResponse.error("获取漏洞记录详情失败：" + e.getMessage());
        }
    }

    @PostMapping("/vulnerability/fix")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "更新漏洞修复状态", description = "更新漏洞的修复状态")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "参数错误"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<String> fixVulnerability(
            @Parameter(description = "漏洞 ID", required = true) @RequestParam Long id,
            @Parameter(description = "修复说明") @RequestParam(required = false) String fixDescription) {
        
        try {
            vulnerabilityRecordService.fixVulnerability(id, fixDescription);
            return ApiResponse.success("更新成功");
        } catch (Exception e) {
            log.error("更新漏洞修复状态失败", e);
            return ApiResponse.error("更新失败：" + e.getMessage());
        }
    }
}
