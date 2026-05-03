package com.petshop.controller.api;

import com.petshop.dto.audit.*;
import com.petshop.dto.response.ApiResponse;
import com.petshop.dto.response.PageResult;
import com.petshop.entity.audit.AuditSecurityAlert;
import com.petshop.service.audit.AuditSecurityAlertService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 安全告警 Controller
 */
@RestController
@RequestMapping("/api/admin/audit/security-alert")
@Tag(name = "安全告警", description = "安全告警查询和处理")
@PreAuthorize("hasRole('ADMIN')")
public class AuditSecurityAlertController {

    @Autowired
    private AuditSecurityAlertService auditSecurityAlertService;

    @GetMapping("/page")
    @Operation(summary = "分页查询安全告警")
    public ApiResponse<PageResult<AuditSecurityAlertDTO>> pageQuery(AuditAlertQuery query) {
        List<AuditSecurityAlertDTO> list = auditSecurityAlertService.pageQuery(query);
        Long total = auditSecurityAlertService.countQuery(query);
        PageResult<AuditSecurityAlertDTO> pageResult = PageResult.<AuditSecurityAlertDTO>builder()
                .list(list)
                .total(total)
                .build();
        return ApiResponse.success(pageResult);
    }

    @GetMapping("/stats")
    @Operation(summary = "获取统计信息")
    public ApiResponse<AuditAlertStatsDTO> getStats(AuditAlertQuery query) {
        AuditAlertStatsDTO stats = auditSecurityAlertService.getStats(query);
        return ApiResponse.success(stats);
    }

    @GetMapping("/{id}")
    @Operation(summary = "获取告警详情")
    public ApiResponse<AuditSecurityAlertDTO> getDetail(@PathVariable Long id) {
        AuditSecurityAlert alert = auditSecurityAlertService.getById(id);
        if (alert == null) {
            return ApiResponse.error("告警不存在");
        }
        AuditSecurityAlertDTO dto = new AuditSecurityAlertDTO();
        org.springframework.beans.BeanUtils.copyProperties(alert, dto);
        return ApiResponse.success(dto);
    }

    @PostMapping("/handle/{id}")
    @Operation(summary = "处理安全告警")
    public ApiResponse<Void> handleAlert(@PathVariable Long id,
                                         @RequestParam String handleResult) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        Integer handlerId = 1; // TODO: 从用户信息中获取
        String handlerName = authentication.getName();
        auditSecurityAlertService.handleAlert(id, handlerId, handlerName, handleResult);
        return ApiResponse.success("处理成功");
    }

    @PostMapping("/ignore/{id}")
    @Operation(summary = "忽略安全告警")
    public ApiResponse<Void> ignoreAlert(@PathVariable Long id) {
        auditSecurityAlertService.ignoreAlert(id);
        return ApiResponse.success("忽略成功");
    }

    @PostMapping
    @Operation(summary = "创建安全告警")
    public ApiResponse<Void> createAlert(@RequestBody AuditSecurityAlert alert) {
        alert.setCreatedAt(LocalDateTime.now());
        auditSecurityAlertService.createAlert(alert);
        return ApiResponse.success("创建成功");
    }
}
