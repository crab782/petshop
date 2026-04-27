package com.petshop.service.marketing;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.marketing.CouponTemplate;
import java.time.LocalDateTime;
import java.util.List;

public interface CouponTemplateService extends IService<CouponTemplate> {
    
    List<CouponTemplate> findByType(String type);
    
    List<CouponTemplate> findByStatus(String status);
    
    List<CouponTemplate> findValidTemplates(LocalDateTime now);
    
    List<CouponTemplate> findByApplicableScope(String scope);
    
    boolean updateIssuedQuantity(Integer templateId, Integer quantity);
    
    boolean updateUsedQuantity(Integer templateId, Integer quantity);
    
    boolean checkCanIssue(Integer templateId, Integer quantity);
    
    CouponTemplate findByCouponCode(String couponCode);
}
