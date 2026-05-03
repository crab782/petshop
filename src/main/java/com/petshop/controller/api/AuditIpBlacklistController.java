package com.petshop.controller.api;

import com.petshop.dto.audit.*;
import com.petshop.dto.response.ApiResponse;
import com.petshop.dto.response.PageResult;
import com.petshop.entity.audit.AuditIpBlacklist;
import com.petshop.service.audit.AuditIpBlacklistService;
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
 * IP 黑名单 Controller
 */
@RestController
@RequestMapping("/api/admin/audit/ip-blacklist")
@Tag(name = "IP 黑名单", description = "IP 黑名单管理")
@PreAuthorize("hasRole('ADMIN')")
public class AuditIpBlacklistController {

    @Autowired
    private AuditIpBlacklistService auditIpBlacklistService;

    @GetMapping("/page")
    @Operation(summary = "分页查询 IP 黑名单")
    public ApiResponse<PageResult<AuditIpBlacklistDTO>> pageQuery(AuditIpBlacklistQuery query) {
        List<AuditIpBlacklistDTO> list = auditIpBlacklistService.pageQuery(query);
        Long total = auditIpBlacklistService.countQuery(query);
        PageResult<AuditIpBlacklistDTO> pageResult = PageResult.<AuditIpBlacklistDTO>builder()
                .list(list)
                .total(total)
                .build();
        return ApiResponse.success(pageResult);
    }

    @GetMapping("/{id}")
    @Operation(summary = "获取黑名单详情")
    public ApiResponse<AuditIpBlacklistDTO> getDetail(@PathVariable Long id) {
        AuditIpBlacklist blacklist = auditIpBlacklistService.getById(id);
        if (blacklist == null) {
            return ApiResponse.error("黑名单记录不存在");
        }
        AuditIpBlacklistDTO dto = new AuditIpBlacklistDTO();
        org.springframework.beans.BeanUtils.copyProperties(blacklist, dto);
        return ApiResponse.success(dto);
    }

    @PostMapping
    @Operation(summary = "添加到黑名单")
    public ApiResponse<Void> addToBlacklist(@RequestBody AuditIpBlacklist blacklist) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        blacklist.setOperatorId(1); // TODO: 从用户信息中获取
        blacklist.setOperatorName(authentication.getName());
        blacklist.setCreatedAt(LocalDateTime.now());
        blacklist.setEnabled(true);
        auditIpBlacklistService.addToBlacklist(blacklist);
        return ApiResponse.success("添加成功");
    }

    @PutMapping("/{id}")
    @Operation(summary = "更新黑名单")
    public ApiResponse<Void> updateBlacklist(@PathVariable Long id,
                                              @RequestBody AuditIpBlacklist blacklist) {
        blacklist.setId(id);
        auditIpBlacklistService.updateBlacklist(blacklist);
        return ApiResponse.success("更新成功");
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "从黑名单移除")
    public ApiResponse<Void> removeFromBlacklist(@PathVariable Long id) {
        auditIpBlacklistService.removeFromBlacklist(id);
        return ApiResponse.success("删除成功");
    }

    @PutMapping("/{id}/toggle")
    @Operation(summary = "启用/禁用黑名单")
    public ApiResponse<Void> toggleBlacklist(@PathVariable Long id,
                                              @RequestParam Boolean enabled) {
        auditIpBlacklistService.toggleBlacklist(id, enabled);
        return ApiResponse.success("操作成功");
    }

    @GetMapping("/check/{ip}")
    @Operation(summary = "检查 IP 是否在黑名单中")
    public ApiResponse<Boolean> checkIp(@PathVariable String ip) {
        boolean isBlacklisted = auditIpBlacklistService.isBlacklisted(ip);
        return ApiResponse.success(isBlacklisted);
    }
}
