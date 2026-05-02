package com.petshop.service.marketing.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.marketing.UserCoupon;
import com.petshop.mapper.marketing.UserCouponMapper;
import com.petshop.service.marketing.UserCouponService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class UserCouponServiceImpl extends ServiceImpl<UserCouponMapper, UserCoupon> implements UserCouponService {
    
    @Override
    public List<UserCoupon> findByUserId(Integer userId) {
        return lambdaQuery()
                .eq(UserCoupon::getUserId, userId)
                .orderByDesc(UserCoupon::getCreatedAt)
                .list();
    }
    
    @Override
    public List<UserCoupon> findByCouponId(Integer couponId) {
        return lambdaQuery()
                .eq(UserCoupon::getCouponId, couponId)
                .orderByDesc(UserCoupon::getCreatedAt)
                .list();
    }
    
    @Override
    public List<UserCoupon> findByStatus(String status) {
        return lambdaQuery()
                .eq(UserCoupon::getStatus, status)
                .orderByDesc(UserCoupon::getCreatedAt)
                .list();
    }
    
    @Override
    public Page<UserCoupon> findUserCouponsPage(Integer userId, String status, int page, int size) {
        LambdaQueryWrapper<UserCoupon> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(UserCoupon::getUserId, userId);
        if (status != null && !status.isEmpty()) {
            wrapper.eq(UserCoupon::getStatus, status);
        }
        wrapper.orderByDesc(UserCoupon::getCreatedAt);
        return page(new Page<>(page, size), wrapper);
    }
    
    @Override
    public List<UserCoupon> findUserValidCoupons(Integer userId, LocalDateTime now) {
        return lambdaQuery()
                .eq(UserCoupon::getUserId, userId)
                .eq(UserCoupon::getStatus, "unused")
                .le(UserCoupon::getValidStartTime, now)
                .ge(UserCoupon::getValidEndTime, now)
                .orderByAsc(UserCoupon::getValidEndTime)
                .list();
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean receiveCoupon(Integer userId, Integer couponId) {
        if (!checkUserCanReceive(userId, couponId)) {
            return false;
        }
        
        UserCoupon userCoupon = new UserCoupon();
        userCoupon.setUserId(Long.valueOf(userId));
        userCoupon.setCouponId(Long.valueOf(couponId));
        userCoupon.setStatus("unused");
        userCoupon.setReceiveTime(LocalDateTime.now());
        
        return save(userCoupon);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean useCoupon(Integer userCouponId, Integer orderId) {
        UserCoupon userCoupon = getById(userCouponId);
        if (userCoupon == null || !"unused".equals(userCoupon.getStatus())) {
            return false;
        }
        
        userCoupon.setStatus("used");
        userCoupon.setUseTime(LocalDateTime.now());
        userCoupon.setOrderId(Long.valueOf(orderId));
        
        return updateById(userCoupon);
    }
    
    @Override
    public boolean checkUserCanReceive(Integer userId, Integer couponId) {
        long count = lambdaQuery()
                .eq(UserCoupon::getUserId, userId)
                .eq(UserCoupon::getCouponId, couponId)
                .count();
        return count == 0;
    }
    
    @Override
    public int countUserCoupons(Integer userId, String status) {
        Long count = lambdaQuery()
                .eq(UserCoupon::getUserId, userId)
                .eq(status != null && !status.isEmpty(), UserCoupon::getStatus, status)
                .count();
        return count.intValue();
    }
}
