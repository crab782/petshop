package com.petshop.controller.admin.crm;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.Admin;
import com.petshop.entity.CrmMemberLevel;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.service.crm.CrmMemberLevelService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@Tag(name = "平台端 - 会员等级管理", description = "平台管理员使用的会员等级管理 API")
@RestController
@RequestMapping("/api/admin/crm/members")
@Validated
public class CrmMemberLevelController {

    @Autowired
    private CrmMemberLevelService crmMemberLevelService;

    private Admin getCurrentAdmin() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())) {
            throw new RuntimeException("未授权访问，请先登录");
        }
        String username;
        if (authentication.getPrincipal() instanceof org.springframework.security.core.userdetails.UserDetails) {
            username = ((org.springframework.security.core.userdetails.UserDetails) authentication.getPrincipal()).getUsername();
        } else {
            username = authentication.getPrincipal().toString();
        }
        // 这里简化处理，实际应该从数据库查询管理员信息
        Admin admin = new Admin();
        admin.setUsername(username);
        return admin;
    }

    @Operation(summary = "获取会员等级列表", description = "分页获取会员等级列表，支持关键字搜索和状态筛选")
    @GetMapping("/levels")
    public ResponseEntity<ApiResponse<Page<CrmMemberLevel>>> getLevels(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") int page,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "关键字（等级名称/编码/描述）") @RequestParam(required = false) String keyword,
            @Parameter(description = "状态（active/disabled）") @RequestParam(required = false) String status) {
        getCurrentAdmin();
        Page<CrmMemberLevel> levelPage = crmMemberLevelService.getLevels(page, size, keyword, status);
        return ResponseEntity.ok(ApiResponse.success(levelPage));
    }

    @Operation(summary = "获取会员等级详情", description = "根据 ID 获取会员等级详细信息")
    @GetMapping("/levels/{levelId}")
    public ResponseEntity<ApiResponse<CrmMemberLevel>> getLevel(
            @Parameter(description = "会员等级 ID", example = "1") @PathVariable Integer levelId) {
        getCurrentAdmin();
        try {
            CrmMemberLevel level = crmMemberLevelService.getLevelById(levelId);
            return ResponseEntity.ok(ApiResponse.success(level));
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, e.getMessage()));
        }
    }

    @Operation(summary = "创建会员等级", description = "添加新的会员等级")
    @PostMapping("/levels")
    public ResponseEntity<ApiResponse<CrmMemberLevel>> createLevel(
            @Parameter(description = "会员等级信息") @Valid @RequestBody CrmMemberLevel level) {
        getCurrentAdmin();
        try {
            CrmMemberLevel createdLevel = crmMemberLevelService.createLevel(level);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("会员等级创建成功", createdLevel));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "创建会员等级失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "更新会员等级", description = "更新会员等级信息")
    @PutMapping("/levels/{levelId}")
    public ResponseEntity<ApiResponse<CrmMemberLevel>> updateLevel(
            @Parameter(description = "会员等级 ID", example = "1") @PathVariable Integer levelId,
            @Parameter(description = "会员等级信息") @Valid @RequestBody CrmMemberLevel level) {
        getCurrentAdmin();
        try {
            CrmMemberLevel updatedLevel = crmMemberLevelService.updateLevel(levelId, level);
            return ResponseEntity.ok(ApiResponse.success("会员等级更新成功", updatedLevel));
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, e.getMessage()));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新会员等级失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "删除会员等级", description = "根据 ID 删除会员等级")
    @DeleteMapping("/levels/{levelId}")
    public ResponseEntity<ApiResponse<Void>> deleteLevel(
            @Parameter(description = "会员等级 ID", example = "1") @PathVariable Integer levelId) {
        getCurrentAdmin();
        try {
            crmMemberLevelService.deleteLevel(levelId);
            return ResponseEntity.ok(ApiResponse.success("会员等级删除成功", null));
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "删除会员等级失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "批量删除会员等级", description = "批量删除多个会员等级")
    @DeleteMapping("/levels/batch")
    public ResponseEntity<ApiResponse<Void>> batchDeleteLevels(
            @Parameter(description = "会员等级 ID 列表") @RequestBody List<Integer> levelIds) {
        getCurrentAdmin();
        try {
            crmMemberLevelService.batchDeleteLevels(levelIds);
            return ResponseEntity.ok(ApiResponse.success("批量删除会员等级成功", null));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "批量删除会员等级失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "启用会员等级", description = "启用已禁用的会员等级")
    @PutMapping("/levels/{levelId}/enable")
    public ResponseEntity<ApiResponse<CrmMemberLevel>> enableLevel(
            @Parameter(description = "会员等级 ID", example = "1") @PathVariable Integer levelId) {
        getCurrentAdmin();
        try {
            CrmMemberLevel level = crmMemberLevelService.enableLevel(levelId);
            return ResponseEntity.ok(ApiResponse.success("会员等级已启用", level));
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "启用会员等级失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "禁用会员等级", description = "禁用会员等级")
    @PutMapping("/levels/{levelId}/disable")
    public ResponseEntity<ApiResponse<CrmMemberLevel>> disableLevel(
            @Parameter(description = "会员等级 ID", example = "1") @PathVariable Integer levelId) {
        getCurrentAdmin();
        try {
            CrmMemberLevel level = crmMemberLevelService.disableLevel(levelId);
            return ResponseEntity.ok(ApiResponse.success("会员等级已禁用", level));
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "禁用会员等级失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取所有启用的会员等级", description = "获取所有处于启用状态的会员等级列表")
    @GetMapping("/levels/active")
    public ResponseEntity<ApiResponse<List<CrmMemberLevel>>> getActiveLevels() {
        getCurrentAdmin();
        try {
            List<CrmMemberLevel> levels = crmMemberLevelService.getAllActiveLevels();
            return ResponseEntity.ok(ApiResponse.success(levels));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取会员等级列表失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取会员等级统计信息", description = "获取会员等级的统计信息")
    @GetMapping("/levels/statistics")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getLevelStatistics() {
        getCurrentAdmin();
        try {
            Map<String, Object> statistics = crmMemberLevelService.getLevelStatistics();
            return ResponseEntity.ok(ApiResponse.success(statistics));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取统计信息失败：" + e.getMessage()));
        }
    }
}
