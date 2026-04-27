package com.petshop.service.marketing;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.marketing.Coupon;
import java.time.LocalDateTime;
import java.util.List;

public interface CouponService extends IService<Coupon> {
    
    List<Coupon> findByTemplateId(Integer templateId);
    
    List<Coupon> findByUserId(Integer userId);
    
    List<Coupon> findByStatus(String status);
    
    List<Coupon> findUserValidCoupons(Integer userId, LocalDateTime now);
    
    Page<Coupon> findUserCouponsPage(Integer userId, String status, int page, int size);
    
    boolean issueCoupon(Integer templateId, Integer userId, String sourceType, Integer sourceId);
    
    boolean batchIssueCoupon(Integer templateId, List<Integer> userIds, String sourceType);
    
    boolean useCoupon(Integer couponId, Integer orderId);
    
    boolean freezeCoupon(Integer couponId);
    
    boolean unfreezeCoupon(Integer couponId);
    
    boolean checkCouponValid(Integer couponId, Integer userId);
    
    boolean checkCouponExpired();
    
    int batchUpdateExpiredCoupons();
    
    Coupon findByCouponCode(String couponCode);
}
