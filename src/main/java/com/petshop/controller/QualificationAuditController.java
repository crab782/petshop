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
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;

@Tag(name = "资质审核管理", description = "商家资质审核 API")
@RestController
@RequestMapping("/api/admin/operations/qualification-audits")
@Validated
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

    @Operation(summary = "获取资质审核列表", description = "获取所有资质审核记录列表")
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<QualificationAuditDTO>>> getAllAudits() {
        try {
            List<QualificationAuditDTO> audits = qualificationAuditService.getAllAudits();
            return ResponseEntity.ok(ApiResponse.success("获取资质审核列表成功", audits));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取资质审核列表失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "根据 ID 获取资质审核", description = "根据审核记录 ID 获取详细信息")
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<QualificationAuditDTO>> getAuditById(
            @Parameter(description = "审核记录 ID", example = "1") @PathVariable Integer id) {
        try {
            QualificationAuditDTO audit = qualificationAuditService.getAuditById(id);
            return ResponseEntity.ok(ApiResponse.success("获取资质审核详情成功", audit));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取资质审核详情失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "创建资质审核记录", description = "添加新的资质审核记录")
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<QualificationAuditDTO>> createAudit(
            @Parameter(description = "资质审核信息") @Valid @RequestBody QualificationAuditRequest request) {
        try {
            QualificationAuditDTO audit = qualificationAuditService.createAudit(request);
            return ResponseEntity.ok(ApiResponse.success("资质审核记录创建成功", audit));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "创建资质审核记录失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "更新资质审核记录", description = "更新资质审核记录信息")
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<QualificationAuditDTO>> updateAudit(
            @Parameter(description = "审核记录 ID", example = "1") @PathVariable Integer id,
            @Parameter(description = "资质审核信息") @Valid @RequestBody QualificationAuditRequest request) {
        try {
            QualificationAuditDTO audit = qualificationAuditService.updateAudit(id, request);
            return ResponseEntity.ok(ApiResponse.success("资质审核记录更新成功", audit));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "更新资质审核记录失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "删除资质审核记录", description = "删除指定的资质审核记录")
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteAudit(
            @Parameter(description = "审核记录 ID", example = "1") @PathVariable Integer id) {
        try {
            qualificationAuditService.deleteAudit(id);
            return ResponseEntity.ok(ApiResponse.success("资质审核记录删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "删除资质审核记录失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "根据商家 ID 获取资质审核", description = "获取指定商家的所有资质审核记录")
    @GetMapping("/merchant/{merchantId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<QualificationAuditDTO>>> getAuditsByMerchantId(
            @Parameter(description = "商家 ID", example = "1") @PathVariable Integer merchantId) {
        try {
            List<QualificationAuditDTO> audits = qualificationAuditService.getAuditsByMerchantId(merchantId);
            return ResponseEntity.ok(ApiResponse.success("获取商家资质审核列表成功", audits));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取商家资质审核列表失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取待审核资质记录", description = "获取所有待审核的资质记录")
    @GetMapping("/pending")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<QualificationAuditDTO>>> getPendingAudits() {
        try {
            List<QualificationAuditDTO> audits = qualificationAuditService.getPendingAudits();
            return ResponseEntity.ok(ApiResponse.success("获取待审核资质记录成功", audits));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取待审核资质记录失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "审核资质", description = "审核商家资质记录")
    @PostMapping("/{id}/audit")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<QualificationAuditDTO>> auditQualification(
            @Parameter(description = "审核记录 ID", example = "1") @PathVariable Integer id,
            @Parameter(description = "审核状态", example = "approved") @RequestParam String status,
            @Parameter(description = "审核意见") @RequestParam(required = false) String opinion) {
        try {
            Admin admin = getCurrentAdmin();
            QualificationAuditDTO audit = qualificationAuditService.auditQualification(id, status, opinion, admin.getId());
            return ResponseEntity.ok(ApiResponse.success("资质审核成功", audit));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "资质审核失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取即将到期的资质记录", description = "获取指定天数内即将到期的资质记录")
    @GetMapping("/expiring/{days}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<QualificationAuditDTO>>> getExpiringAudits(
            @Parameter(description = "天数", example = "30") @PathVariable Integer days) {
        try {
            List<QualificationAuditDTO> audits = qualificationAuditService.getExpiringAudits(days);
            return ResponseEntity.ok(ApiResponse.success("获取即将到期资质记录成功", audits));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取即将到期资质记录失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "发送到期提醒", description = "发送资质到期提醒")
    @PostMapping("/{id}/reminder")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> sendExpirationReminder(
            @Parameter(description = "审核记录 ID", example = "1") @PathVariable Integer id) {
        try {
            qualificationAuditService.sendExpirationReminder(id);
            return ResponseEntity.ok(ApiResponse.success("发送到期提醒成功", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "发送到期提醒失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "批量删除资质审核记录", description = "批量删除资质审核记录")
    @DeleteMapping("/batch")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> batchDeleteAudits(
            @Parameter(description = "审核记录 ID 列表") @RequestBody List<Integer> ids) {
        try {
            qualificationAuditService.batchDeleteAudits(ids);
            return ResponseEntity.ok(ApiResponse.success("批量删除资质审核记录成功", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "批量删除资质审核记录失败：" + e.getMessage()));
        }
    }
}
