package com.petshop.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.CouponCreateRequest;
import com.petshop.dto.CouponUseRequest;
import com.petshop.entity.Coupon;

import java.util.Map;

public interface CouponService extends IService<Coupon> {

    ApiResponse<Coupon> createCoupon(CouponCreateRequest request, Long createdBy);

    ApiResponse<Coupon> claimCoupon(Long couponId, Long userId);

    ApiResponse<Map<String, Object>> useCoupon(Long couponId, CouponUseRequest request);

    ApiResponse<Map<String, Object>> getCouponStatistics(Long couponId);

    ApiResponse<Map<String, Object>> getAvailableCoupons(Long userId, Long merchantId);

    ApiResponse<Map<String, Object>> getUserCoupons(Long userId, String status);
}
