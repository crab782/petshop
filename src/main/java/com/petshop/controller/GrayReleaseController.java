package com.petshop.controller;

import com.petshop.dto.ABTestRequest;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.GrayReleaseRequest;
import com.petshop.entity.AbTest;
import com.petshop.entity.GrayRelease;
import com.petshop.service.GrayReleaseService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@Tag(name = "灰度发布管理", description = "灰度发布配置、A/B测试框架和灰度效果监控接口")
@RestController
@RequestMapping("/api/v1/gray-release")
@RequiredArgsConstructor
public class GrayReleaseController {

    private final GrayReleaseService grayReleaseService;

    @Operation(summary = "创建灰度发布", description = "创建新的灰度发布配置")
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<GrayRelease> createGrayRelease(
            @Valid @RequestBody GrayReleaseRequest request) {
        return grayReleaseService.createGrayRelease(request);
    }

    @Operation(summary = "更新灰度百分比", description = "更新运行中灰度发布的灰度比例")
    @PutMapping("/{id}/percentage")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<GrayRelease> updatePercentage(
            @Parameter(description = "灰度发布ID", required = true) @PathVariable Integer id,
            @Parameter(description = "灰度百分比(0-100)", required = true) @RequestParam Integer percentage) {
        return grayReleaseService.updatePercentage(id, percentage);
    }

    @Operation(summary = "创建A/B测试", description = "创建新的A/B测试实验")
    @PostMapping("/ab-test")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<AbTest> createABTest(
            @Valid @RequestBody ABTestRequest request) {
        return grayReleaseService.createABTest(request);
    }

    @Operation(summary = "获取灰度效果", description = "获取指定灰度发布的效果监控数据")
    @GetMapping("/{id}/effect")
    @PreAuthorize("hasAnyRole('ADMIN', 'MERCHANT')")
    public ApiResponse<Map<String, Object>> getGrayReleaseEffect(
            @Parameter(description = "灰度发布ID", required = true) @PathVariable Integer id) {
        return grayReleaseService.getGrayReleaseEffect(id);
    }

    @Operation(summary = "回滚灰度发布", description = "回滚指定的灰度发布")
    @PostMapping("/{id}/rollback")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> rollbackGrayRelease(
            @Parameter(description = "灰度发布ID", required = true) @PathVariable Integer id) {
        return grayReleaseService.rollbackGrayRelease(id);
    }

    @Operation(summary = "获取灰度发布详情", description = "根据ID获取灰度发布详情")
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MERCHANT')")
    public ApiResponse<GrayRelease> getGrayReleaseById(
            @Parameter(description = "灰度发布ID", required = true) @PathVariable Integer id) {
        return grayReleaseService.getGrayReleaseById(id);
    }

    @Operation(summary = "获取灰度发布列表", description = "分页获取灰度发布列表")
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MERCHANT')")
    public ApiResponse<Map<String, Object>> getGrayReleaseList(
            @Parameter(description = "服务名称") @RequestParam(required = false) String serviceName,
            @Parameter(description = "状态") @RequestParam(required = false) String status,
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") int page,
            @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") int size) {
        return grayReleaseService.getGrayReleaseList(serviceName, status, page, size);
    }

    @Operation(summary = "启动灰度发布", description = "启动待发布状态的灰度发布")
    @PostMapping("/{id}/start")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> startGrayRelease(
            @Parameter(description = "灰度发布ID", required = true) @PathVariable Integer id) {
        return grayReleaseService.startGrayRelease(id);
    }

    @Operation(summary = "暂停灰度发布", description = "暂停运行中的灰度发布")
    @PostMapping("/{id}/pause")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> pauseGrayRelease(
            @Parameter(description = "灰度发布ID", required = true) @PathVariable Integer id) {
        return grayReleaseService.pauseGrayRelease(id);
    }

    @Operation(summary = "完成灰度发布", description = "完成灰度发布，全量发布")
    @PostMapping("/{id}/complete")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> completeGrayRelease(
            @Parameter(description = "灰度发布ID", required = true) @PathVariable Integer id) {
        return grayReleaseService.completeGrayRelease(id);
    }

    @Operation(summary = "获取A/B测试详情", description = "根据ID获取A/B测试详情")
    @GetMapping("/ab-test/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MERCHANT')")
    public ApiResponse<AbTest> getABTestById(
            @Parameter(description = "A/B测试ID", required = true) @PathVariable Integer id) {
        return grayReleaseService.getABTestById(id);
    }

    @Operation(summary = "获取A/B测试列表", description = "分页获取A/B测试列表")
    @GetMapping("/ab-test")
    @PreAuthorize("hasAnyRole('ADMIN', 'MERCHANT')")
    public ApiResponse<Map<String, Object>> getABTestList(
            @Parameter(description = "状态") @RequestParam(required = false) String status,
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") int page,
            @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") int size) {
        return grayReleaseService.getABTestList(status, page, size);
    }

    @Operation(summary = "启动A/B测试", description = "启动待发布状态的A/B测试")
    @PostMapping("/ab-test/{id}/start")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> startABTest(
            @Parameter(description = "A/B测试ID", required = true) @PathVariable Integer id) {
        return grayReleaseService.startABTest(id);
    }

    @Operation(summary = "停止A/B测试", description = "停止运行中的A/B测试")
    @PostMapping("/ab-test/{id}/stop")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> stopABTest(
            @Parameter(description = "A/B测试ID", required = true) @PathVariable Integer id) {
        return grayReleaseService.stopABTest(id);
    }

    @Operation(summary = "获取A/B测试结果", description = "获取A/B测试的实验结果数据")
    @GetMapping("/ab-test/{id}/result")
    @PreAuthorize("hasAnyRole('ADMIN', 'MERCHANT')")
    public ApiResponse<Map<String, Object>> getABTestResult(
            @Parameter(description = "A/B测试ID", required = true) @PathVariable Integer id) {
        return grayReleaseService.getABTestResult(id);
    }
}
