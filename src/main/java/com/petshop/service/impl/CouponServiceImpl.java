package com.petshop.service.impl;

import com.petshop.entity.Coupon;
import com.petshop.common.ApiResponse;

import com.petshop.dto.CouponCreateRequest;
import com.petshop.dto.CouponUseRequest;
import com.petshop.service.CouponService;

import org.springframework.stereotype.Service;
import java.util.Map;
import com.petshop.common.Response;

@Service
public class CouponServiceImpl implements CouponService {

    @Override
    public ApiResponse<Coupon> createCoupon(CouponCreateRequest request, Long createdBy) {
        return null;
    }

    @Override
    public ApiResponse<Coupon> claimCoupon(Long couponId, Long userId) {
        return null;
    }

    @Override
    public ApiResponse<Map<String, Object>> useCoupon(Long couponId, CouponUseRequest request) {
        return Map.of();
    }

    @Override
    public ApiResponse<Map<String, Object>> getCouponStatistics(Long couponId) {
        return Map.of();
    }

    @Override
    public ApiResponse<Map<String, Object>> getAvailableCoupons(Long userId, Long merchantId) {
        return Map.of();
    }

    @Override
    public ApiResponse<Map<String, Object>> getUserCoupons(Long userId, String status) {
        return Map.of();
    }
}
