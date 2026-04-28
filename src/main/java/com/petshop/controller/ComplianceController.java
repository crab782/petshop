package com.petshop.controller;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.ComplianceCheckRequest;
import com.petshop.dto.ComplianceReportRequest;
import com.petshop.entity.RegionCompliance;
import com.petshop.service.ComplianceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@Tag(name = "区域合规管理", description = "区域合规配置管理、合规检查和合规报告生成接口")
@RestController
@RequestMapping("/api/v1/compliance")
@RequiredArgsConstructor
public class ComplianceController {

    private final ComplianceService complianceService;

    @Operation(summary = "合规检查", description = "对业务数据进行合规性检查")
    @PostMapping("/check")
    public ApiResponse<Map<String, Object>> checkCompliance(
            @RequestBody ComplianceCheckRequest request) {
        return complianceService.checkCompliance(request);
    }

    @Operation(summary = "生成合规报告", description = "生成指定时间范围内的合规报告")
    @PostMapping("/report")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Map<String, Object>> generateComplianceReport(
            @RequestBody ComplianceReportRequest request) {
        return complianceService.generateComplianceReport(request);
    }

    @Operation(summary = "获取区域合规配置", description = "获取指定区域的合规配置列表")
    @GetMapping("/region/{regionCode}")
    public ApiResponse<List<RegionCompliance>> getComplianceByRegion(
            @Parameter(description = "地域代码", required = true, example = "CN") 
            @PathVariable String regionCode) {
        return complianceService.getComplianceByRegion(regionCode);
    }

    @Operation(summary = "更新合规配置", description = "更新合规配置的规则内容")
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<RegionCompliance> updateComplianceConfig(
            @Parameter(description = "配置ID", required = true) @PathVariable Long id,
            @Parameter(description = "规则内容(JSON格式)", required = true) @RequestParam String rules) {
        return complianceService.updateComplianceConfig(id, rules);
    }
}
