package com.petshop.controller.api;

import com.petshop.dto.audit.*;
import com.petshop.dto.response.ApiResponse;
import com.petshop.dto.response.PageResult;
import com.petshop.entity.audit.AuditRateLimitConfig;
import com.petshop.service.audit.AuditRateLimitConfigService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 限流配置 Controller
 */
@RestController
@RequestMapping("/api/admin/audit/rate-limit-config")
@Tag(name = "限流配置", description = "限流配置管理")
@PreAuthorize("hasRole('ADMIN')")
public class AuditRateLimitConfigController {

    @Autowired
    private AuditRateLimitConfigService auditRateLimitConfigService;

    @GetMapping("/page")
    @Operation(summary = "分页查询限流配置")
    public ApiResponse<PageResult<AuditRateLimitConfigDTO>> pageQuery(AuditRateLimitConfigQuery query) {
        List<AuditRateLimitConfigDTO> list = auditRateLimitConfigService.pageQuery(query);
        Long total = auditRateLimitConfigService.countQuery(query);
        PageResult<AuditRateLimitConfigDTO> pageResult = PageResult.<AuditRateLimitConfigDTO>builder()
                .list(list)
                .total(total)
                .pageNum(query.getPageNum())
                .pageSize(query.getPageSize())
                .build();
        return ApiResponse.success(pageResult);
    }

    @GetMapping("/{id}")
    @Operation(summary = "获取限流配置详情")
    public ApiResponse<AuditRateLimitConfigDTO> getDetail(@PathVariable Long id) {
        AuditRateLimitConfig config = auditRateLimitConfigService.getById(id);
        if (config == null) {
            return ApiResponse.error("限流配置不存在");
        }
        AuditRateLimitConfigDTO dto = new AuditRateLimitConfigDTO();
        org.springframework.beans.BeanUtils.copyProperties(config, dto);
        return ApiResponse.success(dto);
    }

    @PostMapping
    @Operation(summary = "创建限流配置")
    public ApiResponse<Void> createConfig(@RequestBody AuditRateLimitConfig config) {
        config.setCreatedAt(LocalDateTime.now());
        auditRateLimitConfigService.createConfig(config);
        return ApiResponse.success("创建成功");
    }

    @PutMapping("/{id}")
    @Operation(summary = "更新限流配置")
    public ApiResponse<Void> updateConfig(@PathVariable Long id,
                                           @RequestBody AuditRateLimitConfig config) {
        config.setId(id);
        auditRateLimitConfigService.updateConfig(config);
        return ApiResponse.success("更新成功");
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "删除限流配置")
    public ApiResponse<Void> deleteConfig(@PathVariable Long id) {
        auditRateLimitConfigService.deleteConfig(id);
        return ApiResponse.success("删除成功");
    }

    @PutMapping("/{id}/toggle")
    @Operation(summary = "启用/禁用限流配置")
    public ApiResponse<Void> toggleConfig(@PathVariable Long id,
                                           @RequestParam Boolean enabled) {
        auditRateLimitConfigService.toggleConfig(id, enabled);
        return ApiResponse.success("操作成功");
    }

    @GetMapping("/enabled")
    @Operation(summary = "获取所有启用的限流配置")
    public ApiResponse<List<AuditRateLimitConfig>> getEnabledConfigs() {
        List<AuditRateLimitConfig> configs = auditRateLimitConfigService.getEnabledConfigs();
        return ApiResponse.success(configs);
    }
}
