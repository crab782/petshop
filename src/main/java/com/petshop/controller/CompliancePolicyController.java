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
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "合规政策管理", description = "合规政策和同意管理 API")
@RestController
@RequestMapping("/api/admin/operations")
public class CompliancePolicyController {

    private final CompliancePolicyService compliancePolicyService;

    public CompliancePolicyController(CompliancePolicyService compliancePolicyService) {
        this.compliancePolicyService = compliancePolicyService;
    }

    @Operation(summary = "获取所有合规政策")
    @GetMapping("/compliance-policies")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<CompliancePolicyDTO>>> getAllPolicies() {
        List<CompliancePolicyDTO> policies = compliancePolicyService.getAllPolicies();
        return ResponseEntity.ok(ApiResponse.success(policies));
    }

    @Operation(summary = "根据 ID 获取合规政策")
    @GetMapping("/compliance-policies/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CompliancePolicyDTO>> getPolicyById(
            @Parameter(description = "政策 ID") @PathVariable Integer id) {
        CompliancePolicyDTO policy = compliancePolicyService.getPolicyById(id);
        return ResponseEntity.ok(ApiResponse.success(policy));
    }

    @Operation(summary = "创建合规政策")
    @PostMapping("/compliance-policies")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CompliancePolicyDTO>> createPolicy(
            @Parameter(description = "合规政策信息") @RequestBody CompliancePolicyDTO dto) {
        CompliancePolicyDTO policy = compliancePolicyService.createPolicy(dto);
        return ResponseEntity.ok(ApiResponse.success(policy));
    }

    @Operation(summary = "更新合规政策")
    @PutMapping("/compliance-policies/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CompliancePolicyDTO>> updatePolicy(
            @Parameter(description = "政策 ID") @PathVariable Integer id,
            @Parameter(description = "合规政策信息") @RequestBody CompliancePolicyDTO dto) {
        CompliancePolicyDTO policy = compliancePolicyService.updatePolicy(id, dto);
        return ResponseEntity.ok(ApiResponse.success(policy));
    }

    @Operation(summary = "删除合规政策")
    @DeleteMapping("/compliance-policies/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deletePolicy(
            @Parameter(description = "政策 ID") @PathVariable Integer id) {
        compliancePolicyService.deletePolicy(id);
        return ResponseEntity.ok(ApiResponse.success(null));
    }

    @Operation(summary = "根据类型获取合规政策")
    @GetMapping("/compliance-policies/type/{policyType}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<CompliancePolicyDTO>>> getPoliciesByType(
            @Parameter(description = "政策类型") @PathVariable String policyType) {
        List<CompliancePolicyDTO> policies = compliancePolicyService.getPoliciesByType(policyType);
        return ResponseEntity.ok(ApiResponse.success(policies));
    }

    @Operation(summary = "发布合规政策")
    @PostMapping("/compliance-policies/{id}/publish")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> publishPolicy(
            @Parameter(description = "政策 ID") @PathVariable Integer id) {
        compliancePolicyService.publishPolicy(id);
        return ResponseEntity.ok(ApiResponse.success(null));
    }

    @Operation(summary = "获取最新政策（按类型）")
    @GetMapping("/compliance-policies/latest/{policyType}")
    public ResponseEntity<ApiResponse<CompliancePolicyDTO>> getLatestPolicyByType(
            @Parameter(description = "政策类型") @PathVariable String policyType) {
        CompliancePolicyDTO policy = compliancePolicyService.getLatestPolicyByType(policyType);
        return ResponseEntity.ok(ApiResponse.success(policy));
    }

    @Operation(summary = "保存政策同意")
    @PostMapping("/policy-consents")
    public ResponseEntity<ApiResponse<Void>> savePolicyConsent(
            @Parameter(description = "政策同意信息") @RequestBody PolicyConsentDTO dto) {
        compliancePolicyService.savePolicyConsent(dto);
        return ResponseEntity.ok(ApiResponse.success(null));
    }

    @Operation(summary = "获取用户的政策同意记录")
    @GetMapping("/policy-consents/user/{userId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<PolicyConsentDTO>>> getUserPolicyConsents(
            @Parameter(description = "用户 ID") @PathVariable Integer userId) {
        List<PolicyConsentDTO> consents = compliancePolicyService.getUserPolicyConsents(userId);
        return ResponseEntity.ok(ApiResponse.success(consents));
    }

    @Operation(summary = "获取所有政策同意记录")
    @GetMapping("/policy-consents")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<PolicyConsentDTO>>> getAllPolicyConsents() {
        List<PolicyConsentDTO> consents = compliancePolicyService.getAllPolicyConsents();
        return ResponseEntity.ok(ApiResponse.success(consents));
    }
}
