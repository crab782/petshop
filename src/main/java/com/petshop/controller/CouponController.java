package com.petshop.controller;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.CouponCreateRequest;
import com.petshop.dto.CouponUseRequest;
import com.petshop.entity.Coupon;
import com.petshop.service.CouponService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@Tag(name = "优惠券中心", description = "优惠券创建、领取、使用和统计接口")
@RestController
@RequestMapping("/api/v1/coupons")
@RequiredArgsConstructor
public class CouponController {

    private final CouponService couponService;

    @Operation(summary = "创建优惠券", description = "创建新的优惠券")
    @PostMapping
    public ApiResponse<Coupon> createCoupon(
            @RequestBody CouponCreateRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        Long createdBy = getUserId(userDetails);
        return couponService.createCoupon(request, createdBy);
    }

    @Operation(summary = "领取优惠券", description = "用户领取优惠券")
    @PostMapping("/{id}/claim")
    public ApiResponse<Coupon> claimCoupon(
            @Parameter(description = "优惠券ID") @PathVariable Long id,
            @Parameter(description = "用户ID") @RequestParam Long userId) {
        return couponService.claimCoupon(id, userId);
    }

    @Operation(summary = "使用优惠券", description = "订单使用优惠券")
    @PostMapping("/{id}/use")
    public ApiResponse<Map<String, Object>> useCoupon(
            @Parameter(description = "优惠券ID") @PathVariable Long id,
            @RequestBody CouponUseRequest request) {
        return couponService.useCoupon(id, request);
    }

    @Operation(summary = "获取优惠券统计", description = "获取优惠券使用统计数据")
    @GetMapping("/{id}/statistics")
    public ApiResponse<Map<String, Object>> getCouponStatistics(
            @Parameter(description = "优惠券ID") @PathVariable Long id) {
        return couponService.getCouponStatistics(id);
    }

    @Operation(summary = "获取可用优惠券列表", description = "获取用户可领取的优惠券列表")
    @GetMapping("/available")
    public ApiResponse<Map<String, Object>> getAvailableCoupons(
            @Parameter(description = "用户ID") @RequestParam Long userId,
            @Parameter(description = "商家ID") @RequestParam(required = false) Long merchantId) {
        return couponService.getAvailableCoupons(userId, merchantId);
    }

    @Operation(summary = "获取用户优惠券列表", description = "获取用户已领取的优惠券列表")
    @GetMapping("/user/{userId}")
    public ApiResponse<Map<String, Object>> getUserCoupons(
            @Parameter(description = "用户ID") @PathVariable Long userId,
            @Parameter(description = "状态筛选: unused(未使用), expired(已过期)") @RequestParam(required = false) String status) {
        return couponService.getUserCoupons(userId, status);
    }

    @Operation(summary = "获取优惠券详情", description = "根据ID获取优惠券详情")
    @GetMapping("/{id}")
    public ApiResponse<Coupon> getCouponById(
            @Parameter(description = "优惠券ID") @PathVariable Long id) {
        Coupon coupon = couponService.getById(id);
        if (coupon == null) {
            return ApiResponse.error("优惠券不存在");
        }
        return ApiResponse.success(coupon);
    }

    @Operation(summary = "删除优惠券", description = "删除优惠券（软删除，设置状态为deleted）")
    @DeleteMapping("/{id}")
    public ApiResponse<Void> deleteCoupon(
            @Parameter(description = "优惠券ID") @PathVariable Long id) {
        Coupon coupon = couponService.getById(id);
        if (coupon == null) {
            return ApiResponse.error("优惠券不存在");
        }
        coupon.setStatus("deleted");
        couponService.updateById(coupon);
        return ApiResponse.success("删除成功", null);
    }

    @Operation(summary = "更新优惠券状态", description = "启用或禁用优惠券")
    @PutMapping("/{id}/status")
    public ApiResponse<Coupon> updateCouponStatus(
            @Parameter(description = "优惠券ID") @PathVariable Long id,
            @Parameter(description = "状态: active(启用), inactive(禁用)") @RequestParam String status) {
        Coupon coupon = couponService.getById(id);
        if (coupon == null) {
            return ApiResponse.error("优惠券不存在");
        }
        coupon.setStatus(status);
        couponService.updateById(coupon);
        return ApiResponse.success("状态更新成功", coupon);
    }

    private Long getUserId(UserDetails userDetails) {
        return 1L;
    }
}
