package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.CouponCreateRequest;
import com.petshop.dto.CouponUseRequest;
import com.petshop.entity.Coupon;
import com.petshop.mapper.CouponMapper;
import com.petshop.service.CouponService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class CouponServiceImpl extends ServiceImpl<CouponMapper, Coupon> implements CouponService {

    private final CouponMapper couponMapper;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Coupon> createCoupon(CouponCreateRequest request, Long createdBy) {
        if (request.getCouponCode() != null && !request.getCouponCode().isEmpty()) {
            Coupon existing = couponMapper.selectByCouponCode(request.getCouponCode());
            if (existing != null) {
                return ApiResponse.error("优惠券代码已存在");
            }
        }

        Coupon coupon = new Coupon();
        coupon.setCouponName(request.getCouponName());
        coupon.setCouponCode(request.getCouponCode());
        coupon.setCouponType(request.getCouponType());
        coupon.setDiscountType(request.getDiscountType());
        coupon.setDiscountValue(request.getDiscountValue());
        coupon.setMinPurchase(request.getMinPurchase() != null ? request.getMinPurchase() : BigDecimal.ZERO);
        coupon.setMaxDiscount(request.getMaxDiscount());
        coupon.setTotalQuantity(request.getTotalQuantity());
        coupon.setIssuedQuantity(0);
        coupon.setUsedQuantity(0);
        coupon.setPerUserLimit(request.getPerUserLimit() != null ? request.getPerUserLimit() : 1);
        coupon.setValidFrom(request.getValidFrom());
        coupon.setValidTo(request.getValidTo());
        coupon.setApplicableScope(request.getApplicableScope() != null ? request.getApplicableScope() : "all");
        coupon.setApplicableIds(request.getApplicableIds());
        coupon.setMerchantId(request.getMerchantId());
        coupon.setDescription(request.getDescription());
        coupon.setStatus("active");
        coupon.setCreatedBy(createdBy);
        coupon.setCreatedAt(LocalDateTime.now());
        coupon.setUpdatedAt(LocalDateTime.now());

        couponMapper.insert(coupon);
        log.info("创建优惠券成功，ID: {}, 名称: {}", coupon.getId(), coupon.getCouponName());
        return ApiResponse.success("优惠券创建成功", coupon);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Coupon> claimCoupon(Long couponId, Long userId) {
        Coupon coupon = couponMapper.selectById(couponId);
        if (coupon == null) {
            return ApiResponse.error("优惠券不存在");
        }

        if (!"active".equals(coupon.getStatus())) {
            return ApiResponse.error("优惠券已下架");
        }

        LocalDate today = LocalDate.now();
        if (today.isBefore(coupon.getValidFrom()) || today.isAfter(coupon.getValidTo())) {
            return ApiResponse.error("优惠券不在有效期内");
        }

        if (coupon.getIssuedQuantity() >= coupon.getTotalQuantity()) {
            return ApiResponse.error("优惠券已领完");
        }

        int claimedCount = couponMapper.countUserClaimed(couponId, userId);
        if (claimedCount >= coupon.getPerUserLimit()) {
            return ApiResponse.error("已达到领取上限");
        }

        int updated = couponMapper.incrementIssuedQuantity(couponId);
        if (updated == 0) {
            return ApiResponse.error("领取失败，请重试");
        }

        Map<String, Object> userCoupon = new HashMap<>();
        userCoupon.put("couponId", couponId);
        userCoupon.put("userId", userId);
        userCoupon.put("status", "unused");
        userCoupon.put("claimedAt", LocalDateTime.now());

        log.info("用户领取优惠券成功，用户ID: {}, 优惠券ID: {}", userId, couponId);
        return ApiResponse.success("领取成功", coupon);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Map<String, Object>> useCoupon(Long couponId, CouponUseRequest request) {
        Coupon coupon = couponMapper.selectById(couponId);
        if (coupon == null) {
            return ApiResponse.error("优惠券不存在");
        }

        if (!"active".equals(coupon.getStatus())) {
            return ApiResponse.error("优惠券已失效");
        }

        LocalDate today = LocalDate.now();
        if (today.isBefore(coupon.getValidFrom()) || today.isAfter(coupon.getValidTo())) {
            return ApiResponse.error("优惠券已过期");
        }

        if (coupon.getMinPurchase() != null && request.getOrderAmount().compareTo(coupon.getMinPurchase()) < 0) {
            return ApiResponse.error("订单金额未达到最低消费要求");
        }

        BigDecimal discountAmount = calculateDiscount(coupon, request.getOrderAmount());

        int updated = couponMapper.incrementUsedQuantity(couponId);
        if (updated == 0) {
            return ApiResponse.error("使用失败，请重试");
        }

        Map<String, Object> result = new HashMap<>();
        result.put("couponId", couponId);
        result.put("orderId", request.getOrderId());
        result.put("userId", request.getUserId());
        result.put("originalAmount", request.getOrderAmount());
        result.put("discountAmount", discountAmount);
        result.put("finalAmount", request.getOrderAmount().subtract(discountAmount));
        result.put("usedAt", LocalDateTime.now());

        log.info("使用优惠券成功，用户ID: {}, 优惠券ID: {}, 订单ID: {}, 优惠金额: {}", 
                request.getUserId(), couponId, request.getOrderId(), discountAmount);
        return ApiResponse.success("优惠券使用成功", result);
    }

    @Override
    public ApiResponse<Map<String, Object>> getCouponStatistics(Long couponId) {
        Coupon coupon = couponMapper.selectById(couponId);
        if (coupon == null) {
            return ApiResponse.error("优惠券不存在");
        }

        Map<String, Object> statistics = new HashMap<>();
        statistics.put("couponId", couponId);
        statistics.put("couponName", coupon.getCouponName());
        statistics.put("totalQuantity", coupon.getTotalQuantity());
        statistics.put("issuedQuantity", coupon.getIssuedQuantity());
        statistics.put("usedQuantity", coupon.getUsedQuantity());
        statistics.put("remainingQuantity", coupon.getTotalQuantity() - coupon.getIssuedQuantity());
        statistics.put("usageRate", coupon.getIssuedQuantity() > 0 
                ? BigDecimal.valueOf(coupon.getUsedQuantity())
                    .divide(BigDecimal.valueOf(coupon.getIssuedQuantity()), 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100))
                : BigDecimal.ZERO);
        statistics.put("claimRate", BigDecimal.valueOf(coupon.getIssuedQuantity())
                .divide(BigDecimal.valueOf(coupon.getTotalQuantity()), 4, RoundingMode.HALF_UP)
                .multiply(BigDecimal.valueOf(100)));
        statistics.put("status", coupon.getStatus());
        statistics.put("validFrom", coupon.getValidFrom());
        statistics.put("validTo", coupon.getValidTo());

        return ApiResponse.success(statistics);
    }

    @Override
    public ApiResponse<Map<String, Object>> getAvailableCoupons(Long userId, Long merchantId) {
        List<Coupon> coupons = couponMapper.selectAvailableCoupons();
        
        List<Map<String, Object>> result = new ArrayList<>();
        for (Coupon coupon : coupons) {
            if (merchantId != null && coupon.getMerchantId() != null 
                    && !coupon.getMerchantId().equals(merchantId)) {
                continue;
            }

            int claimedCount = couponMapper.countUserClaimed(coupon.getId(), userId);
            if (claimedCount >= coupon.getPerUserLimit()) {
                continue;
            }

            Map<String, Object> couponMap = convertToMap(coupon);
            couponMap.put("canClaim", true);
            result.add(couponMap);
        }

        Map<String, Object> response = new HashMap<>();
        response.put("coupons", result);
        response.put("total", result.size());
        return ApiResponse.success(response);
    }

    @Override
    public ApiResponse<Map<String, Object>> getUserCoupons(Long userId, String status) {
        LambdaQueryWrapper<Coupon> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Coupon::getStatus, "active");
        
        List<Coupon> allCoupons = couponMapper.selectList(wrapper);
        
        List<Map<String, Object>> result = new ArrayList<>();
        for (Coupon coupon : allCoupons) {
            int claimedCount = couponMapper.countUserClaimed(coupon.getId(), userId);
            if (claimedCount == 0) {
                continue;
            }

            Map<String, Object> couponMap = convertToMap(coupon);
            couponMap.put("claimedCount", claimedCount);
            
            LocalDate today = LocalDate.now();
            if (today.isAfter(coupon.getValidTo())) {
                couponMap.put("userStatus", "expired");
            } else {
                couponMap.put("userStatus", "unused");
            }

            if (status == null || status.isEmpty() || status.equals(couponMap.get("userStatus"))) {
                result.add(couponMap);
            }
        }

        Map<String, Object> response = new HashMap<>();
        response.put("coupons", result);
        response.put("total", result.size());
        return ApiResponse.success(response);
    }

    private BigDecimal calculateDiscount(Coupon coupon, BigDecimal orderAmount) {
        BigDecimal discount = BigDecimal.ZERO;

        if ("percentage".equals(coupon.getDiscountType())) {
            discount = orderAmount.multiply(coupon.getDiscountValue())
                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        } else if ("fixed".equals(coupon.getDiscountType())) {
            discount = coupon.getDiscountValue();
        }

        if (coupon.getMaxDiscount() != null && discount.compareTo(coupon.getMaxDiscount()) > 0) {
            discount = coupon.getMaxDiscount();
        }

        if (discount.compareTo(orderAmount) > 0) {
            discount = orderAmount;
        }

        return discount;
    }

    private Map<String, Object> convertToMap(Coupon coupon) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", coupon.getId());
        map.put("couponName", coupon.getCouponName());
        map.put("couponType", coupon.getCouponType());
        map.put("discountType", coupon.getDiscountType());
        map.put("discountValue", coupon.getDiscountValue());
        map.put("minPurchase", coupon.getMinPurchase());
        map.put("maxDiscount", coupon.getMaxDiscount());
        map.put("validFrom", coupon.getValidFrom());
        map.put("validTo", coupon.getValidTo());
        map.put("applicableScope", coupon.getApplicableScope());
        map.put("description", coupon.getDescription());
        return map;
    }
}
