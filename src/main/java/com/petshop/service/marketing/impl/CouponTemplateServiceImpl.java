package com.petshop.service.marketing.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.marketing.CouponTemplate;
import com.petshop.mapper.marketing.CouponTemplateMapper;
import com.petshop.service.marketing.CouponTemplateService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class CouponTemplateServiceImpl extends ServiceImpl<CouponTemplateMapper, CouponTemplate> implements CouponTemplateService {
    
    @Override
    public List<CouponTemplate> findByType(String type) {
        return lambdaQuery()
                .eq(CouponTemplate::getCouponType, type)
                .orderByDesc(CouponTemplate::getCreatedAt)
                .list();
    }
    
    @Override
    public List<CouponTemplate> findByStatus(String status) {
        return lambdaQuery()
                .eq(CouponTemplate::getStatus, status)
                .orderByDesc(CouponTemplate::getCreatedAt)
                .list();
    }
    
    @Override
    public List<CouponTemplate> findValidTemplates(LocalDateTime now) {
        return lambdaQuery()
                .eq(CouponTemplate::getStatus, "enabled")
                .le(CouponTemplate::getValidStartTime, now)
                .ge(CouponTemplate::getValidEndTime, now)
                .orderByDesc(CouponTemplate::getCreatedAt)
                .list();
    }
    
    @Override
    public List<CouponTemplate> findByApplicableScope(String scope) {
        return lambdaQuery()
                .eq(CouponTemplate::getApplyScope, scope)
                .orderByDesc(CouponTemplate::getCreatedAt)
                .list();
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean updateIssuedQuantity(Integer templateId, Integer quantity) {
        CouponTemplate template = getById(templateId.longValue());
        if (template == null) {
            return false;
        }
        template.setIssuedQuantity(template.getIssuedQuantity() + quantity);
        return updateById(template);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean updateUsedQuantity(Integer templateId, Integer quantity) {
        CouponTemplate template = getById(templateId.longValue());
        if (template == null) {
            return false;
        }
        template.setUsedQuantity(template.getUsedQuantity() + quantity);
        return updateById(template);
    }
    
    @Override
    public boolean checkCanIssue(Integer templateId, Integer quantity) {
        CouponTemplate template = getById(templateId.longValue());
        if (template == null) {
            return false;
        }
        if (!"enabled".equals(template.getStatus())) {
            return false;
        }
        int remaining = template.getTotalQuantity() - template.getIssuedQuantity();
        return remaining >= quantity;
    }
    
    @Override
    public CouponTemplate findByCouponCode(String couponCode) {
        return lambdaQuery()
                .eq(CouponTemplate::getTemplateName, couponCode)
                .one();
    }
}
