package com.petshop.service.marketing;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.marketing.UserCoupon;
import java.time.LocalDateTime;
import java.util.List;

public interface UserCouponService extends IService<UserCoupon> {
    
    List<UserCoupon> findByUserId(Integer userId);
    
    List<UserCoupon> findByCouponId(Integer couponId);
    
    List<UserCoupon> findByStatus(String status);
    
    Page<UserCoupon> findUserCouponsPage(Integer userId, String status, int page, int size);
    
    List<UserCoupon> findUserValidCoupons(Integer userId, LocalDateTime now);
    
    boolean receiveCoupon(Integer userId, Integer couponId);
    
    boolean useCoupon(Integer userCouponId, Integer orderId);
    
    boolean checkUserCanReceive(Integer userId, Integer couponId);
    
    int countUserCoupons(Integer userId, String status);
}
