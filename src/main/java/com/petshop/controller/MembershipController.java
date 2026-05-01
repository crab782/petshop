package com.petshop.controller;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.MembershipLevelRequest;
import com.petshop.dto.PointsUpdateRequest;
import com.petshop.entity.MembershipLevel;
import com.petshop.service.MembershipService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@Tag(name = "会员管理", description = "会员等级、积分和权益管理接口")
@RestController
@RequestMapping("/api/v1/membership")
@RequiredArgsConstructor
public class MembershipController {

    private final MembershipService membershipService;

    @Operation(summary = "创建会员等级", description = "创建新的会员等级")
    @PostMapping("/levels")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<MembershipLevel> createMembershipLevel(
            @Valid @RequestBody MembershipLevelRequest request) {
        MembershipLevel level = membershipService.createMembershipLevel(request);
        return ApiResponse.success(level);
    }

    @Operation(summary = "计算用户会员等级", description = "根据用户信息计算当前会员等级")
    @GetMapping("/level/{userId}")
    public ApiResponse<MembershipLevel> calculateUserLevel(
            @Parameter(description = "用户ID", required = true) @PathVariable Long userId) {
        return membershipService.calculateUserLevel(userId);
    }

    @Operation(summary = "更新会员积分", description = "增加或减少会员积分")
    @PostMapping("/points")
    @PreAuthorize("hasAnyRole('ADMIN', 'MERCHANT')")
    public ApiResponse<Integer> updatePoints(
            @Valid @RequestBody PointsUpdateRequest request) {
        return membershipService.updatePoints(request.getUserId(), request);
    }

    @Operation(summary = "获取会员权益", description = "获取指定会员等级的权益详情")
    @GetMapping("/benefits/{levelId}")
    public ApiResponse<Map<String, Object>> getMembershipBenefits(
            @Parameter(description = "会员等级ID", required = true) @PathVariable Integer levelId) {
        return membershipService.getMembershipBenefits(levelId);
    }

    @Operation(summary = "获取所有会员等级", description = "获取所有会员等级列表")
    @GetMapping("/levels")
    public ApiResponse<Map<String, Object>> getAllLevels(
            @Parameter(description = "关键词") @RequestParam(required = false) String keyword,
            @Parameter(description = "状态") @RequestParam(required = false) String status,
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") int page,
            @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") int size) {
        Map<String, Object> result = membershipService.findLevelsWithPage(keyword, status, page, size);
        return ApiResponse.success(result);
    }

    @Operation(summary = "获取活跃会员等级", description = "获取所有活跃状态的会员等级")
    @GetMapping("/levels/active")
    public ApiResponse<java.util.List<MembershipLevel>> getActiveLevels() {
        return ApiResponse.success(membershipService.findActiveLevels());
    }

    @Operation(summary = "更新会员等级", description = "更新指定会员等级信息")
    @PutMapping("/levels/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<MembershipLevel> updateLevel(
            @Parameter(description = "会员等级ID", required = true) @PathVariable Integer id,
            @RequestBody MembershipLevel level) {
        MembershipLevel updated = membershipService.updateLevel(id, level);
        return ApiResponse.success(updated);
    }

    @Operation(summary = "删除会员等级", description = "删除指定的会员等级")
    @DeleteMapping("/levels/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> deleteLevel(
            @Parameter(description = "会员等级ID", required = true) @PathVariable Integer id) {
        membershipService.deleteLevel(id);
        return ApiResponse.success("删除成功", null);
    }
}
