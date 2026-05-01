package com.petshop.controller.admin.crm;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.PageResponse;
import com.petshop.entity.crm.CrmUserProfile;
import com.petshop.entity.crm.CrmUserTag;
import com.petshop.service.crm.CrmUserProfileService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/crm")
@Tag(name = "平台端 CRM - 用户信息管理", description = "平台管理员使用的 CRM 用户信息管理 API")
@SecurityRequirement(name = "sessionAuth")
public class CrmUserProfileController {

    @Autowired
    private CrmUserProfileService crmUserProfileService;

    private boolean isAdminAuthenticated() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.isAuthenticated()) {
            return authentication.getAuthorities().stream()
                    .anyMatch(auth -> auth.getAuthority().equals("ROLE_admin"));
        }
        return false;
    }

    @Operation(summary = "获取用户列表", description = "获取系统中所有用户的列表（分页、搜索、筛选）")
    @GetMapping("/users")
    public ApiResponse<PageResponse<CrmUserProfile>> getUsers(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") int page,
            @Parameter(description = "每页数量", example = "10") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "搜索关键字") @RequestParam(required = false) String keyword,
            @Parameter(description = "风险等级") @RequestParam(required = false) String riskLevel,
            @Parameter(description = "流失风险") @RequestParam(required = false) String churnRisk) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        Page<CrmUserProfile> userProfilePage = crmUserProfileService.getProfiles(page, size, keyword, riskLevel, churnRisk);
        
        PageResponse<CrmUserProfile> pageResponse = PageResponse.<CrmUserProfile>builder()
                .data(userProfilePage.getRecords())
                .total(userProfilePage.getTotal())
                .page((int) userProfilePage.getCurrent())
                .pageSize((int) userProfilePage.getSize())
                .totalPages((int) ((userProfilePage.getTotal() + size - 1) / size))
                .build();
        
        return ApiResponse.success(pageResponse);
    }

    @Operation(summary = "获取用户详情", description = "根据用户 ID 获取用户详细信息")
    @GetMapping("/users/{userId}")
    public ApiResponse<CrmUserProfile> getUserDetail(
            @Parameter(description = "用户 ID", required = true) @PathVariable Integer userId) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        CrmUserProfile profile = crmUserProfileService.getProfileByUserId(userId);
        if (profile == null) {
            return ApiResponse.error(404, "用户不存在");
        }
        
        return ApiResponse.success(profile);
    }

    @Operation(summary = "更新用户标签", description = "更新用户的标签列表")
    @PutMapping("/users/{userId}/tags")
    public ApiResponse<Boolean> updateUserTags(
            @Parameter(description = "用户 ID", required = true) @PathVariable Integer userId,
            @Parameter(description = "标签列表", required = true) @RequestBody List<CrmUserTag> tags) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        try {
            crmUserProfileService.updateUserTags(userId, tags);
            return ApiResponse.success("用户标签更新成功", true);
        } catch (Exception e) {
            return ApiResponse.error(500, "更新用户标签失败：" + e.getMessage());
        }
    }

    @Operation(summary = "冻结用户", description = "冻结指定用户账户")
    @PutMapping("/users/{userId}/freeze")
    public ApiResponse<Boolean> freezeUser(
            @Parameter(description = "用户 ID", required = true) @PathVariable Integer userId,
            @Parameter(description = "冻结原因") @RequestBody Map<String, String> body) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        try {
            String reason = body != null ? body.get("reason") : "未提供原因";
            crmUserProfileService.freezeUser(userId, reason);
            return ApiResponse.success("用户已冻结", true);
        } catch (Exception e) {
            return ApiResponse.error(500, "冻结用户失败：" + e.getMessage());
        }
    }

    @Operation(summary = "解封用户", description = "解封指定用户账户")
    @PutMapping("/users/{userId}/unfreeze")
    public ApiResponse<Boolean> unfreezeUser(
            @Parameter(description = "用户 ID", required = true) @PathVariable Integer userId) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        try {
            crmUserProfileService.unfreezeUser(userId);
            return ApiResponse.success("用户已解封", true);
        } catch (Exception e) {
            return ApiResponse.error(500, "解封用户失败：" + e.getMessage());
        }
    }

    @Operation(summary = "获取用户统计", description = "获取用户相关统计数据")
    @GetMapping("/users/statistics")
    public ApiResponse<Map<String, Object>> getUserStatistics() {
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        Map<String, Object> stats = crmUserProfileService.getUserStatistics();
        return ApiResponse.success(stats);
    }

    @Operation(summary = "创建用户档案", description = "创建新的用户档案")
    @PostMapping("/users/profile")
    public ApiResponse<CrmUserProfile> createProfile(
            @Parameter(description = "用户档案信息", required = true) @RequestBody CrmUserProfile profile) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        try {
            CrmUserProfile created = crmUserProfileService.createProfile(profile);
            return ApiResponse.success(created);
        } catch (Exception e) {
            return ApiResponse.error(500, "创建用户档案失败：" + e.getMessage());
        }
    }

    @Operation(summary = "更新用户档案", description = "更新用户档案信息")
    @PutMapping("/users/profile")
    public ApiResponse<CrmUserProfile> updateProfile(
            @Parameter(description = "用户档案信息", required = true) @RequestBody CrmUserProfile profile) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        try {
            CrmUserProfile updated = crmUserProfileService.updateProfile(profile);
            return ApiResponse.success(updated);
        } catch (Exception e) {
            return ApiResponse.error(500, "更新用户档案失败：" + e.getMessage());
        }
    }
}
