package com.petshop.controller.admin.crm;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.Admin;
import com.petshop.entity.crm.CrmMemberBenefit;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.service.crm.CrmMemberBenefitService;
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

@Tag(name = "平台端 - 会员权益管理", description = "平台管理员使用的会员权益管理 API")
@RestController
@RequestMapping("/api/admin/crm/members")
@Validated
public class CrmMemberBenefitController {

    @Autowired
    private CrmMemberBenefitService crmMemberBenefitService;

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
        Admin admin = new Admin();
        admin.setUsername(username);
        return admin;
    }

    @Operation(summary = "获取会员权益列表", description = "分页获取会员权益列表，支持筛选")
    @GetMapping("/benefits")
    public ResponseEntity<ApiResponse<Page<CrmMemberBenefit>>> getBenefits(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") int page,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "会员等级 ID") @RequestParam(required = false) Integer levelId,
            @Parameter(description = "权益类型") @RequestParam(required = false) String benefitType,
            @Parameter(description = "状态（active/disabled）") @RequestParam(required = false) String status) {
        getCurrentAdmin();
        Page<CrmMemberBenefit> benefitPage = crmMemberBenefitService.getBenefits(
                page, size, levelId, benefitType, status);
        return ResponseEntity.ok(ApiResponse.success(benefitPage));
    }

    @Operation(summary = "获取会员权益详情", description = "根据 ID 获取会员权益详细信息")
    @GetMapping("/benefits/{benefitId}")
    public ResponseEntity<ApiResponse<CrmMemberBenefit>> getBenefit(
            @Parameter(description = "会员权益 ID", example = "1") @PathVariable Integer benefitId) {
        getCurrentAdmin();
        try {
            CrmMemberBenefit benefit = crmMemberBenefitService.getBenefitById(benefitId);
            return ResponseEntity.ok(ApiResponse.success(benefit));
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, e.getMessage()));
        }
    }

    @Operation(summary = "创建会员权益", description = "添加新的会员权益")
    @PostMapping("/benefits")
    public ResponseEntity<ApiResponse<CrmMemberBenefit>> createBenefit(
            @Parameter(description = "会员权益信息") @Valid @RequestBody CrmMemberBenefit benefit) {
        getCurrentAdmin();
        try {
            CrmMemberBenefit createdBenefit = crmMemberBenefitService.createBenefit(benefit);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("会员权益创建成功", createdBenefit));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "创建会员权益失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "更新会员权益", description = "更新会员权益信息")
    @PutMapping("/benefits/{benefitId}")
    public ResponseEntity<ApiResponse<CrmMemberBenefit>> updateBenefit(
            @Parameter(description = "会员权益 ID", example = "1") @PathVariable Integer benefitId,
            @Parameter(description = "会员权益信息") @Valid @RequestBody CrmMemberBenefit benefit) {
        getCurrentAdmin();
        try {
            CrmMemberBenefit updatedBenefit = crmMemberBenefitService.updateBenefit(benefitId, benefit);
            return ResponseEntity.ok(ApiResponse.success("会员权益更新成功", updatedBenefit));
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, e.getMessage()));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新会员权益失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "删除会员权益", description = "根据 ID 删除会员权益")
    @DeleteMapping("/benefits/{benefitId}")
    public ResponseEntity<ApiResponse<Void>> deleteBenefit(
            @Parameter(description = "会员权益 ID", example = "1") @PathVariable Integer benefitId) {
        getCurrentAdmin();
        try {
            crmMemberBenefitService.deleteBenefit(benefitId);
            return ResponseEntity.ok(ApiResponse.success("会员权益删除成功", null));
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "删除会员权益失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "批量删除会员权益", description = "批量删除多个会员权益")
    @DeleteMapping("/benefits/batch")
    public ResponseEntity<ApiResponse<Void>> batchDeleteBenefits(
            @Parameter(description = "会员权益 ID 列表") @RequestBody List<Integer> benefitIds) {
        getCurrentAdmin();
        try {
            crmMemberBenefitService.batchDeleteBenefits(benefitIds);
            return ResponseEntity.ok(ApiResponse.success("批量删除会员权益成功", null));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "批量删除会员权益失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取指定等级的权益", description = "获取指定会员等级的所有权益")
    @GetMapping("/levels/{levelId}/benefits")
    public ResponseEntity<ApiResponse<List<CrmMemberBenefit>>> getBenefitsByLevel(
            @Parameter(description = "会员等级 ID", example = "1") @PathVariable Integer levelId) {
        getCurrentAdmin();
        try {
            List<CrmMemberBenefit> benefits = crmMemberBenefitService.getBenefitsByLevelId(levelId);
            return ResponseEntity.ok(ApiResponse.success(benefits));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取权益列表失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取所有启用的权益", description = "获取所有处于启用状态的会员权益")
    @GetMapping("/benefits/active")
    public ResponseEntity<ApiResponse<List<CrmMemberBenefit>>> getActiveBenefits() {
        getCurrentAdmin();
        try {
            List<CrmMemberBenefit> benefits = crmMemberBenefitService.getAllActiveBenefits();
            return ResponseEntity.ok(ApiResponse.success(benefits));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取权益列表失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "启用会员权益", description = "启用已禁用的会员权益")
    @PutMapping("/benefits/{benefitId}/enable")
    public ResponseEntity<ApiResponse<CrmMemberBenefit>> enableBenefit(
            @Parameter(description = "会员权益 ID", example = "1") @PathVariable Integer benefitId) {
        getCurrentAdmin();
        try {
            CrmMemberBenefit benefit = crmMemberBenefitService.enableBenefit(benefitId);
            return ResponseEntity.ok(ApiResponse.success("会员权益已启用", benefit));
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "启用会员权益失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "禁用会员权益", description = "禁用会员权益")
    @PutMapping("/benefits/{benefitId}/disable")
    public ResponseEntity<ApiResponse<CrmMemberBenefit>> disableBenefit(
            @Parameter(description = "会员权益 ID", example = "1") @PathVariable Integer benefitId) {
        getCurrentAdmin();
        try {
            CrmMemberBenefit benefit = crmMemberBenefitService.disableBenefit(benefitId);
            return ResponseEntity.ok(ApiResponse.success("会员权益已禁用", benefit));
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "禁用会员权益失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取会员权益统计信息", description = "获取会员权益的统计信息")
    @GetMapping("/benefits/statistics")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getBenefitStatistics() {
        getCurrentAdmin();
        try {
            Map<String, Object> statistics = crmMemberBenefitService.getBenefitStatistics();
            return ResponseEntity.ok(ApiResponse.success(statistics));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取统计信息失败：" + e.getMessage()));
        }
    }
}
