package com.petshop.controller.api.pms;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.pms.StandardOptimizationDTO;
import com.petshop.dto.pms.StandardUpdateRequest;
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
 * 标准优化控制器
 * 用于管理服务质量标准优化
 */
@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/admin/pms/quality")
@Tag(name = "标准优化管理", description = "标准优化管理相关接口")
public class PmsStandardOptimizeController {

    @GetMapping("/optimizations")
    @PreAuthorize("hasAuthority('admin:pms:quality:optimization:list')")
    @Operation(summary = "获取优化建议", description = "获取质量标准优化建议列表")
    public ApiResponse<List<StandardOptimizationDTO>> getOptimizationSuggestions(
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size
    ) {
        log.info("获取质量标准优化建议，type: {}, status: {}, page: {}, size: {}", type, status, page, size);
        try {
            List<StandardOptimizationDTO> optimizationList = List.of();
            return ApiResponse.success(optimizationList);
        } catch (Exception e) {
            log.error("获取质量标准优化建议失败", e);
            return ApiResponse.error("获取优化建议失败：" + e.getMessage());
        }
    }

    @PutMapping("/standards/{id}")
    @PreAuthorize("hasAuthority('admin:pms:quality:standard:update')")
    @Operation(summary = "更新标准", description = "更新服务质量标准")
    public ApiResponse<Void> updateQualityStandard(
            @Parameter(description = "标准 ID") @PathVariable Long id,
            @Validated @RequestBody StandardUpdateRequest request
    ) {
        log.info("更新服务质量标准，id: {}, name: {}", id, request.getName());
        try {
            return ApiResponse.success("更新标准成功");
        } catch (Exception e) {
            log.error("更新服务质量标准失败，id: {}", id, e);
            return ApiResponse.error("更新标准失败：" + e.getMessage());
        }
    }
}
