package com.petshop.controller.api.pms;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.pms.ServiceAuditDTO;
import com.petshop.dto.pms.ServiceAuditRequest;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 服务审核控制器
 * 用于管理平台服务的审核流程
 */
@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/admin/pms/service/audits")
@Tag(name = "服务审核管理", description = "服务审核管理相关接口")
public class PmsServiceAuditController {

    @GetMapping
    @PreAuthorize("hasAuthority('admin:pms:service:audit:list')")
    @Operation(summary = "获取审核列表", description = "获取待审核或已审核的服务列表")
    public ApiResponse<List<ServiceAuditDTO>> getAuditList(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size
    ) {
        log.info("获取服务审核列表，status: {}, keyword: {}, page: {}, size: {}", status, keyword, page, size);
        try {
            List<ServiceAuditDTO> auditList = List.of();
            return ApiResponse.success(auditList);
        } catch (Exception e) {
            log.error("获取服务审核列表失败", e);
            return ApiResponse.error("获取审核列表失败：" + e.getMessage());
        }
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('admin:pms:service:audit:detail')")
    @Operation(summary = "获取审核详情", description = "获取指定服务的审核详细信息")
    public ApiResponse<ServiceAuditDTO> getAuditDetail(
            @Parameter(description = "审核 ID") @PathVariable Long id
    ) {
        log.info("获取服务审核详情，id: {}", id);
        try {
            ServiceAuditDTO auditDetail = new ServiceAuditDTO();
            return ApiResponse.success(auditDetail);
        } catch (Exception e) {
            log.error("获取服务审核详情失败，id: {}", id, e);
            return ApiResponse.error("获取审核详情失败：" + e.getMessage());
        }
    }

    @PostMapping("/{id}/approve")
    @PreAuthorize("hasAuthority('admin:pms:service:audit:approve')")
    @Operation(summary = "审核通过", description = "审核通过指定的服务")
    public ApiResponse<Void> approveAudit(
            @Parameter(description = "审核 ID") @PathVariable Long id,
            @Validated @RequestBody ServiceAuditRequest request
    ) {
        log.info("审核通过服务，id: {}, auditOpinion: {}", id, request.getAuditOpinion());
        try {
            return ApiResponse.success("审核通过成功");
        } catch (Exception e) {
            log.error("审核通过失败，id: {}", id, e);
            return ApiResponse.error("审核通过失败：" + e.getMessage());
        }
    }

    @PostMapping("/{id}/reject")
    @PreAuthorize("hasAuthority('admin:pms:service:audit:reject')")
    @Operation(summary = "审核拒绝", description = "审核拒绝指定的服务")
    public ApiResponse<Void> rejectAudit(
            @Parameter(description = "审核 ID") @PathVariable Long id,
            @Validated @RequestBody ServiceAuditRequest request
    ) {
        log.info("审核拒绝服务，id: {}, auditOpinion: {}", id, request.getAuditOpinion());
        try {
            return ApiResponse.success("审核拒绝成功");
        } catch (Exception e) {
            log.error("审核拒绝失败，id: {}", id, e);
            return ApiResponse.error("审核拒绝失败：" + e.getMessage());
        }
    }
}
