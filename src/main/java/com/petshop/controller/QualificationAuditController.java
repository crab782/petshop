package com.petshop.controller;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.QualificationAuditDTO;
import com.petshop.dto.QualificationAuditRequest;
import com.petshop.entity.Admin;
import com.petshop.mapper.AdminMapper;
import com.petshop.service.QualificationAuditService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "资质审核管理", description = "商家资质审核 API")
@RestController
@RequestMapping("/api/admin/operations")
public class QualificationAuditController {

    private final QualificationAuditService qualificationAuditService;
    private final AdminMapper adminMapper;

    public QualificationAuditController(QualificationAuditService qualificationAuditService, AdminMapper adminMapper) {
        this.qualificationAuditService = qualificationAuditService;
        this.adminMapper = adminMapper;
    }

    private Admin getCurrentAdmin() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())) {
            throw new RuntimeException("未授权访问，请先登录");
        }
        String username;
        if (authentication.getPrincipal() instanceof UserDetails) {
            username = ((UserDetails) authentication.getPrincipal()).getUsername();
        } else {
            username = authentication.getPrincipal().toString();
        }
        Admin admin = adminMapper.selectOne(new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<Admin>()
                .eq(Admin::getUsername, username));
        if (admin == null) {
            throw new RuntimeException("管理员不存在");
        }
        return admin;
    }

    @Operation(summary = "获取所有资质审核记录")
    @GetMapping("/qualification-audits")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<QualificationAuditDTO>>> getAllAudits() {
        List<QualificationAuditDTO> audits = qualificationAuditService.getAllAudits();
        return ResponseEntity.ok(ApiResponse.success(audits));
    }

    @Operation(summary = "根据 ID 获取资质审核记录")
    @GetMapping("/qualification-audits/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<QualificationAuditDTO>> getAuditById(
            @Parameter(description = "审核记录 ID") @PathVariable Integer id) {
        QualificationAuditDTO audit = qualificationAuditService.getAuditById(id);
        return ResponseEntity.ok(ApiResponse.success(audit));
    }

    @Operation(summary = "创建资质审核记录")
    @PostMapping("/qualification-audits")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<QualificationAuditDTO>> createAudit(
            @Parameter(description = "资质审核信息") @RequestBody QualificationAuditRequest request) {
        QualificationAuditDTO audit = qualificationAuditService.createAudit(request);
        return ResponseEntity.ok(ApiResponse.success(audit));
    }

    @Operation(summary = "更新资质审核记录")
    @PutMapping("/qualification-audits/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<QualificationAuditDTO>> updateAudit(
            @Parameter(description = "审核记录 ID") @PathVariable Integer id,
            @Parameter(description = "资质审核信息") @RequestBody QualificationAuditRequest request) {
        QualificationAuditDTO audit = qualificationAuditService.updateAudit(id, request);
        return ResponseEntity.ok(ApiResponse.success(audit));
    }

    @Operation(summary = "删除资质审核记录")
    @DeleteMapping("/qualification-audits/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteAudit(
            @Parameter(description = "审核记录 ID") @PathVariable Integer id) {
        qualificationAuditService.deleteAudit(id);
        return ResponseEntity.ok(ApiResponse.success(null));
    }

    @Operation(summary = "根据商家 ID 获取资质审核记录")
    @GetMapping("/qualification-audits/merchant/{merchantId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<QualificationAuditDTO>>> getAuditsByMerchantId(
            @Parameter(description = "商家 ID") @PathVariable Integer merchantId) {
        List<QualificationAuditDTO> audits = qualificationAuditService.getAuditsByMerchantId(merchantId);
        return ResponseEntity.ok(ApiResponse.success(audits));
    }

    @Operation(summary = "获取待审核资质记录")
    @GetMapping("/qualification-audits/pending")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<QualificationAuditDTO>>> getPendingAudits() {
        List<QualificationAuditDTO> audits = qualificationAuditService.getPendingAudits();
        return ResponseEntity.ok(ApiResponse.success(audits));
    }

    @Operation(summary = "审核资质")
    @PostMapping("/qualification-audits/{id}/audit")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<QualificationAuditDTO>> auditQualification(
            @Parameter(description = "审核记录 ID") @PathVariable Integer id,
            @Parameter(description = "审核状态") @RequestParam String status,
            @Parameter(description = "审核意见") @RequestParam(required = false) String opinion) {
        Admin admin = getCurrentAdmin();
        QualificationAuditDTO audit = qualificationAuditService.auditQualification(id, status, opinion, admin.getId());
        return ResponseEntity.ok(ApiResponse.success(audit));
    }

    @Operation(summary = "获取即将到期的资质记录")
    @GetMapping("/qualification-audits/expiring/{days}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<QualificationAuditDTO>>> getExpiringAudits(
            @Parameter(description = "天数") @PathVariable Integer days) {
        List<QualificationAuditDTO> audits = qualificationAuditService.getExpiringAudits(days);
        return ResponseEntity.ok(ApiResponse.success(audits));
    }

    @Operation(summary = "发送到期提醒")
    @PostMapping("/qualification-audits/{id}/reminder")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> sendExpirationReminder(
            @Parameter(description = "审核记录 ID") @PathVariable Integer id) {
        qualificationAuditService.sendExpirationReminder(id);
        return ResponseEntity.ok(ApiResponse.success(null));
    }
}
