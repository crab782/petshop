package com.petshop.service.impl.marketing;

import com.petshop.entity.marketing.UserCoupon;
import com.petshop.service.impl.marketing.UserCouponServiceImpl;


import com.petshop.service.marketing.UserCouponService;


import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class UserCouponServiceImpl implements UserCouponService {

    @Override
    public List<UserCoupon> findByUserId(Integer userId) {
        return List.of();
    }

    @Override
    public List<UserCoupon> findByCouponId(Integer couponId) {
        return List.of();
    }

    @Override
    public List<UserCoupon> findByStatus(String status) {
        return List.of();
    }

    @Override
    public Page<UserCoupon> findUserCouponsPage(Integer userId, String status, int page, int size) {
        return new Page<>();
    }

    @Override
    public List<UserCoupon> findUserValidCoupons(Integer userId, LocalDateTime now) {
        return List.of();
    }

    @Override
    public boolean receiveCoupon(Integer userId, Integer couponId) {
        return false;
    }

    @Override
    public boolean useCoupon(Integer userCouponId, Integer orderId) {
        return false;
    }

    @Override
    public boolean checkUserCanReceive(Integer userId, Integer couponId) {
        return false;
    }

    @Override
    public int countUserCoupons(Integer userId, String status) {
        return 0;
    }
}
