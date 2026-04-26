package com.petshop.controller;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.CompliancePolicyDTO;
import com.petshop.dto.PolicyConsentDTO;
import com.petshop.service.CompliancePolicyService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;

@Tag(name = "合规政策管理", description = "合规政策和同意管理 API")
@RestController
@RequestMapping("/api/admin/operations/compliance-policies")
@Validated
public class CompliancePolicyController {

    private final CompliancePolicyService compliancePolicyService;

    public CompliancePolicyController(CompliancePolicyService compliancePolicyService) {
        this.compliancePolicyService = compliancePolicyService;
    }

    @Operation(summary = "获取合规政策列表", description = "获取所有合规政策列表")
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<CompliancePolicyDTO>>> getAllPolicies() {
        try {
            List<CompliancePolicyDTO> policies = compliancePolicyService.getAllPolicies();
            return ResponseEntity.ok(ApiResponse.success("获取合规政策列表成功", policies));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取合规政策列表失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "根据 ID 获取合规政策", description = "根据政策 ID 获取详细信息")
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CompliancePolicyDTO>> getPolicyById(
            @Parameter(description = "政策 ID", example = "1") @PathVariable Integer id) {
        try {
            CompliancePolicyDTO policy = compliancePolicyService.getPolicyById(id);
            return ResponseEntity.ok(ApiResponse.success("获取合规政策详情成功", policy));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取合规政策详情失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "创建合规政策", description = "添加新的合规政策")
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CompliancePolicyDTO>> createPolicy(
            @Parameter(description = "合规政策信息") @Valid @RequestBody CompliancePolicyDTO dto) {
        try {
            CompliancePolicyDTO policy = compliancePolicyService.createPolicy(dto);
            return ResponseEntity.ok(ApiResponse.success("合规政策创建成功", policy));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "创建合规政策失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "更新合规政策", description = "更新合规政策信息")
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CompliancePolicyDTO>> updatePolicy(
            @Parameter(description = "政策 ID", example = "1") @PathVariable Integer id,
            @Parameter(description = "合规政策信息") @Valid @RequestBody CompliancePolicyDTO dto) {
        try {
            CompliancePolicyDTO policy = compliancePolicyService.updatePolicy(id, dto);
            return ResponseEntity.ok(ApiResponse.success("合规政策更新成功", policy));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "更新合规政策失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "删除合规政策", description = "删除指定的合规政策")
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deletePolicy(
            @Parameter(description = "政策 ID", example = "1") @PathVariable Integer id) {
        try {
            compliancePolicyService.deletePolicy(id);
            return ResponseEntity.ok(ApiResponse.success("合规政策删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "删除合规政策失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "根据类型获取合规政策", description = "根据政策类型获取合规政策列表")
    @GetMapping("/type/{policyType}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<CompliancePolicyDTO>>> getPoliciesByType(
            @Parameter(description = "政策类型", example = "PRIVACY") @PathVariable String policyType) {
        try {
            List<CompliancePolicyDTO> policies = compliancePolicyService.getPoliciesByType(policyType);
            return ResponseEntity.ok(ApiResponse.success("获取合规政策列表成功", policies));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取合规政策列表失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "发布合规政策", description = "发布指定的合规政策")
    @PostMapping("/{id}/publish")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> publishPolicy(
            @Parameter(description = "政策 ID", example = "1") @PathVariable Integer id) {
        try {
            compliancePolicyService.publishPolicy(id);
            return ResponseEntity.ok(ApiResponse.success("合规政策发布成功", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "发布合规政策失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取最新政策", description = "根据类型获取最新的合规政策")
    @GetMapping("/latest/{policyType}")
    public ResponseEntity<ApiResponse<CompliancePolicyDTO>> getLatestPolicyByType(
            @Parameter(description = "政策类型", example = "PRIVACY") @PathVariable String policyType) {
        try {
            CompliancePolicyDTO policy = compliancePolicyService.getLatestPolicyByType(policyType);
            return ResponseEntity.ok(ApiResponse.success("获取最新合规政策成功", policy));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取最新合规政策失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "批量删除合规政策", description = "批量删除合规政策")
    @DeleteMapping("/batch")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> batchDeletePolicies(
            @Parameter(description = "政策 ID 列表") @RequestBody List<Integer> ids) {
        try {
            compliancePolicyService.batchDeletePolicies(ids);
            return ResponseEntity.ok(ApiResponse.success("批量删除合规政策成功", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "批量删除合规政策失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "保存政策同意", description = "保存用户对合规政策的同意")
    @PostMapping("/consents")
    public ResponseEntity<ApiResponse<Void>> savePolicyConsent(
            @Parameter(description = "政策同意信息") @Valid @RequestBody PolicyConsentDTO dto) {
        try {
            compliancePolicyService.savePolicyConsent(dto);
            return ResponseEntity.ok(ApiResponse.success("保存政策同意成功", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "保存政策同意失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取用户的政策同意记录", description = "获取指定用户的所有政策同意记录")
    @GetMapping("/consents/user/{userId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<PolicyConsentDTO>>> getUserPolicyConsents(
            @Parameter(description = "用户 ID", example = "1") @PathVariable Integer userId) {
        try {
            List<PolicyConsentDTO> consents = compliancePolicyService.getUserPolicyConsents(userId);
            return ResponseEntity.ok(ApiResponse.success("获取用户政策同意记录成功", consents));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取用户政策同意记录失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取所有政策同意记录", description = "获取所有用户的政策同意记录")
    @GetMapping("/consents")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<PolicyConsentDTO>>> getAllPolicyConsents() {
        try {
            List<PolicyConsentDTO> consents = compliancePolicyService.getAllPolicyConsents();
            return ResponseEntity.ok(ApiResponse.success("获取所有政策同意记录成功", consents));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取所有政策同意记录失败：" + e.getMessage()));
        }
    }
}
