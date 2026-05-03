package com.petshop.service.marketing.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.marketing.Coupon;
import com.petshop.entity.marketing.CouponTemplate;
import com.petshop.mapper.marketing.CouponMapper;
import com.petshop.service.marketing.CouponService;
import com.petshop.service.marketing.CouponTemplateService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class CouponServiceImpl extends ServiceImpl<CouponMapper, Coupon> implements CouponService {
    
    @Autowired
    private CouponTemplateService couponTemplateService;
    
    @Override
    public List<Coupon> findByTemplateId(Integer templateId) {
        return lambdaQuery()
                .eq(Coupon::getTemplateId, templateId)
                .orderByDesc(Coupon::getCreatedAt)
                .list();
    }
    
    @Override
    public List<Coupon> findByUserId(Integer userId) {
        return lambdaQuery()
                .eq(Coupon::getUserId, userId)
                .orderByDesc(Coupon::getCreatedAt)
                .list();
    }
    
    @Override
    public List<Coupon> findByStatus(String status) {
        return lambdaQuery()
                .eq(Coupon::getStatus, status)
                .orderByDesc(Coupon::getCreatedAt)
                .list();
    }
    
    @Override
    public List<Coupon> findUserValidCoupons(Integer userId, LocalDateTime now) {
        return lambdaQuery()
                .eq(Coupon::getUserId, userId)
                .eq(Coupon::getStatus, "unused")
                .le(Coupon::getValidStartTime, now)
                .ge(Coupon::getValidEndTime, now)
                .orderByAsc(Coupon::getValidEndTime)
                .list();
    }
    
    @Override
    public Page<Coupon> findUserCouponsPage(Integer userId, String status, int page, int size) {
        LambdaQueryWrapper<Coupon> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Coupon::getUserId, userId);
        if (status != null && !status.isEmpty()) {
            wrapper.eq(Coupon::getStatus, status);
        }
        wrapper.orderByDesc(Coupon::getCreatedAt);
        return page(new Page<>(page, size), wrapper);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean issueCoupon(Integer templateId, Integer userId, String sourceType, Integer sourceId) {
        CouponTemplate template = couponTemplateService.getById(templateId);
        if (template == null) {
            return false;
        }
        
        if (!couponTemplateService.checkCanIssue(templateId, 1)) {
            return false;
        }
        
        Coupon coupon = new Coupon();
        coupon.setTemplateId(templateId.longValue());
        coupon.setCouponCode(generateCouponCode());
        coupon.setBatchNo(generateBatchNo());
        coupon.setUserId(userId);
        coupon.setSourceType(sourceType);
        coupon.setSourceId(sourceId);
        coupon.setStatus("unused");
        
        if ("fixed".equals(template.getValidType())) {
            coupon.setValidStartTime(template.getValidStartTime());
            coupon.setValidEndTime(template.getValidEndTime());
        } else {
            LocalDateTime now = LocalDateTime.now();
            coupon.setValidStartTime(now);
            coupon.setValidEndTime(now.plusDays(template.getValidDays()));
        }
        
        boolean saved = save(coupon);
        if (saved) {
            couponTemplateService.updateIssuedQuantity(templateId, 1);
        }
        return saved;
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean batchIssueCoupon(Integer templateId, List<Integer> userIds, String sourceType) {
        CouponTemplate template = couponTemplateService.getById(templateId);
        if (template == null) {
            return false;
        }
        
        if (!couponTemplateService.checkCanIssue(templateId, userIds.size())) {
            return false;
        }
        
        int successCount = 0;
        for (Integer userId : userIds) {
            if (issueCoupon(templateId, userId, sourceType, null)) {
                successCount++;
            }
        }
        
        return successCount == userIds.size();
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean useCoupon(Integer couponId, Integer orderId) {
        Coupon coupon = getById(couponId);
        if (coupon == null || !"unused".equals(coupon.getStatus())) {
            return false;
        }
        
        coupon.setStatus("used");
        coupon.setUsedTime(LocalDateTime.now());
        coupon.setUsedOrderId(orderId);
        
        boolean updated = updateById(coupon);
        if (updated) {
            couponTemplateService.updateUsedQuantity(coupon.getTemplateId().intValue(), 1);
        }
        return updated;
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean freezeCoupon(Integer couponId) {
        Coupon coupon = getById(couponId);
        if (coupon == null || !"unused".equals(coupon.getStatus())) {
            return false;
        }
        
        coupon.setStatus("frozen");
        return updateById(coupon);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean unfreezeCoupon(Integer couponId) {
        Coupon coupon = getById(couponId);
        if (coupon == null || !"frozen".equals(coupon.getStatus())) {
            return false;
        }
        
        coupon.setStatus("unused");
        return updateById(coupon);
    }
    
    @Override
    public boolean checkCouponValid(Integer couponId, Integer userId) {
        Coupon coupon = getById(couponId);
        if (coupon == null) {
            return false;
        }
        
        if (!userId.equals(coupon.getUserId())) {
            return false;
        }
        
        if (!"unused".equals(coupon.getStatus())) {
            return false;
        }
        
        LocalDateTime now = LocalDateTime.now();
        return now.isAfter(coupon.getValidStartTime()) && now.isBefore(coupon.getValidEndTime());
    }
    
    @Override
    public boolean checkCouponExpired() {
        return false;
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public int batchUpdateExpiredCoupons() {
        LocalDateTime now = LocalDateTime.now();
        List<Coupon> expiredCoupons = lambdaQuery()
                .eq(Coupon::getStatus, "unused")
                .lt(Coupon::getValidEndTime, now)
                .list();
        
        int count = 0;
        for (Coupon coupon : expiredCoupons) {
            coupon.setStatus("expired");
            if (updateById(coupon)) {
                count++;
            }
        }
        return count;
    }
    
    @Override
    public Coupon findByCouponCode(String couponCode) {
        return lambdaQuery()
                .eq(Coupon::getCouponCode, couponCode)
                .one();
    }
    
    private String generateCouponCode() {
        return UUID.randomUUID().toString().replace("-", "").substring(0, 16).toUpperCase();
    }
    
    private String generateBatchNo() {
        return "B" + System.currentTimeMillis();
    }
}
