package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.ShopAnnouncement;
import com.petshop.entity.ShopAppointmentRule;
import com.petshop.entity.ShopPromotion;
import com.petshop.entity.ShopSetting;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.ShopAnnouncementMapper;
import com.petshop.mapper.ShopAppointmentRuleMapper;
import com.petshop.mapper.ShopPromotionMapper;
import com.petshop.mapper.ShopSettingMapper;
import com.petshop.service.ShopSettingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 店铺设置服务实现类
 */
@Service
public class ShopSettingServiceImpl implements ShopSettingService {

    @Autowired
    private ShopSettingMapper shopSettingMapper;

    @Autowired
    private ShopAppointmentRuleMapper shopAppointmentRuleMapper;

    @Autowired
    private ShopPromotionMapper shopPromotionMapper;

    @Autowired
    private ShopAnnouncementMapper shopAnnouncementMapper;

    // ==================== 店铺设置管理 ====================
    
    @Override
    public ShopSetting getSetting(Long merchantId, String settingKey) {
        LambdaQueryWrapper<ShopSetting> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShopSetting::getMerchantId, merchantId)
                .eq(ShopSetting::getSettingKey, settingKey);
        List<ShopSetting> settings = shopSettingMapper.selectList(wrapper);
        return settings.isEmpty() ? null : settings.get(0);
    }

    @Override
    public List<ShopSetting> getAllSettings(Long merchantId) {
        LambdaQueryWrapper<ShopSetting> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShopSetting::getMerchantId, merchantId)
                .orderByAsc(ShopSetting::getSettingKey);
        return shopSettingMapper.selectList(wrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void updateSetting(Long merchantId, String settingKey, String settingValue) {
        ShopSetting setting = getSetting(merchantId, settingKey);
        
        if (setting == null) {
            setting = new ShopSetting();
            setting.setMerchantId(merchantId);
            setting.setSettingKey(settingKey);
            setting.setSettingValue(settingValue);
            setting.setCreatedAt(LocalDateTime.now());
            setting.setUpdatedAt(LocalDateTime.now());
            shopSettingMapper.insert(setting);
        } else {
            setting.setSettingValue(settingValue);
            setting.setUpdatedAt(LocalDateTime.now());
            shopSettingMapper.updateById(setting);
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void batchUpdateSettings(Long merchantId, List<ShopSetting> settings) {
        for (ShopSetting setting : settings) {
            updateSetting(merchantId, setting.getSettingKey(), setting.getSettingValue());
        }
    }

    // ==================== 定价管理 ====================
    
    @Override
    public ShopSetting getPricingRule(Long merchantId, String serviceType) {
        return getSetting(merchantId, "pricing_" + serviceType);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void updatePricingRule(Long merchantId, String serviceType, String pricingData) {
        updateSetting(merchantId, "pricing_" + serviceType, pricingData);
    }

    @Override
    public List<ShopSetting> getAllPricingRules(Long merchantId) {
        LambdaQueryWrapper<ShopSetting> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShopSetting::getMerchantId, merchantId)
                .like(ShopSetting::getSettingKey, "pricing_")
                .orderByAsc(ShopSetting::getSettingKey);
        return shopSettingMapper.selectList(wrapper);
    }

    // ==================== 预约规则管理 ====================
    
    @Override
    public List<ShopAppointmentRule> getAppointmentRules(Long merchantId) {
        LambdaQueryWrapper<ShopAppointmentRule> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShopAppointmentRule::getMerchantId, merchantId)
                .orderByDesc(ShopAppointmentRule::getCreatedAt);
        return shopAppointmentRuleMapper.selectList(wrapper);
    }

    @Override
    public ShopAppointmentRule getAppointmentRuleById(Long ruleId) {
        ShopAppointmentRule rule = shopAppointmentRuleMapper.selectById(ruleId);
        if (rule == null) {
            throw new ResourceNotFoundException("预约规则不存在");
        }
        return rule;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ShopAppointmentRule addAppointmentRule(ShopAppointmentRule rule) {
        if (rule == null || rule.getMerchantId() == null) {
            throw new IllegalArgumentException("商家 ID 不能为空");
        }
        
        rule.setStatus("active");
        rule.setCreatedAt(LocalDateTime.now());
        rule.setUpdatedAt(LocalDateTime.now());
        shopAppointmentRuleMapper.insert(rule);
        return rule;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ShopAppointmentRule updateAppointmentRule(ShopAppointmentRule rule) {
        if (rule == null || rule.getId() == null) {
            throw new IllegalArgumentException("规则信息不能为空");
        }
        
        ShopAppointmentRule existing = shopAppointmentRuleMapper.selectById(rule.getId());
        if (existing == null) {
            throw new ResourceNotFoundException("规则不存在");
        }
        
        rule.setUpdatedAt(LocalDateTime.now());
        shopAppointmentRuleMapper.updateById(rule);
        return rule;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void deleteAppointmentRule(Long ruleId) {
        ShopAppointmentRule rule = shopAppointmentRuleMapper.selectById(ruleId);
        if (rule == null) {
            throw new ResourceNotFoundException("规则不存在");
        }
        shopAppointmentRuleMapper.deleteById(ruleId);
    }

    @Override
    public Page<ShopAppointmentRule> getAppointmentRulesPage(Long merchantId, int page, int size) {
        Page<ShopAppointmentRule> resultPage = new Page<>(page, size);
        LambdaQueryWrapper<ShopAppointmentRule> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShopAppointmentRule::getMerchantId, merchantId)
                .orderByDesc(ShopAppointmentRule::getCreatedAt);
        return shopAppointmentRuleMapper.selectPage(resultPage, wrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void toggleAppointmentRuleStatus(Long ruleId, String status) {
        ShopAppointmentRule rule = shopAppointmentRuleMapper.selectById(ruleId);
        if (rule == null) {
            throw new ResourceNotFoundException("规则不存在");
        }
        
        rule.setStatus(status);
        rule.setUpdatedAt(LocalDateTime.now());
        shopAppointmentRuleMapper.updateById(rule);
    }

    // ==================== 优惠活动管理 ====================
    
    @Override
    public List<ShopPromotion> getPromotions(Long merchantId) {
        LambdaQueryWrapper<ShopPromotion> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShopPromotion::getMerchantId, merchantId)
                .orderByDesc(ShopPromotion::getStartTime);
        return shopPromotionMapper.selectList(wrapper);
    }

    @Override
    public List<ShopPromotion> getActivePromotions(Long merchantId) {
        LocalDateTime now = LocalDateTime.now();
        LambdaQueryWrapper<ShopPromotion> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShopPromotion::getMerchantId, merchantId)
                .eq(ShopPromotion::getStatus, "active")
                .le(ShopPromotion::getStartTime, now)
                .ge(ShopPromotion::getEndTime, now)
                .orderByDesc(ShopPromotion::getStartTime);
        return shopPromotionMapper.selectList(wrapper);
    }

    @Override
    public ShopPromotion getPromotionById(Long promotionId) {
        ShopPromotion promotion = shopPromotionMapper.selectById(promotionId);
        if (promotion == null) {
            throw new ResourceNotFoundException("优惠活动不存在");
        }
        return promotion;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ShopPromotion addPromotion(ShopPromotion promotion) {
        if (promotion == null || promotion.getMerchantId() == null) {
            throw new IllegalArgumentException("商家 ID 不能为空");
        }
        
        if (promotion.getUsedCount() == null) {
            promotion.setUsedCount(0);
        }
        
        promotion.setStatus("active");
        promotion.setCreatedAt(LocalDateTime.now());
        promotion.setUpdatedAt(LocalDateTime.now());
        shopPromotionMapper.insert(promotion);
        return promotion;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ShopPromotion updatePromotion(ShopPromotion promotion) {
        if (promotion == null || promotion.getId() == null) {
            throw new IllegalArgumentException("活动信息不能为空");
        }
        
        ShopPromotion existing = shopPromotionMapper.selectById(promotion.getId());
        if (existing == null) {
            throw new ResourceNotFoundException("活动不存在");
        }
        
        promotion.setUpdatedAt(LocalDateTime.now());
        shopPromotionMapper.updateById(promotion);
        return promotion;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void deletePromotion(Long promotionId) {
        ShopPromotion promotion = shopPromotionMapper.selectById(promotionId);
        if (promotion == null) {
            throw new ResourceNotFoundException("活动不存在");
        }
        shopPromotionMapper.deleteById(promotionId);
    }

    @Override
    public Page<ShopPromotion> getPromotionsPage(Long merchantId, int page, int size) {
        Page<ShopPromotion> resultPage = new Page<>(page, size);
        LambdaQueryWrapper<ShopPromotion> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShopPromotion::getMerchantId, merchantId)
                .orderByDesc(ShopPromotion::getStartTime);
        return shopPromotionMapper.selectPage(resultPage, wrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void togglePromotionStatus(Long promotionId, String status) {
        ShopPromotion promotion = shopPromotionMapper.selectById(promotionId);
        if (promotion == null) {
            throw new ResourceNotFoundException("活动不存在");
        }
        
        promotion.setStatus(status);
        promotion.setUpdatedAt(LocalDateTime.now());
        shopPromotionMapper.updateById(promotion);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void usePromotion(Long promotionId) {
        ShopPromotion promotion = shopPromotionMapper.selectById(promotionId);
        if (promotion == null) {
            throw new ResourceNotFoundException("活动不存在");
        }
        
        if (promotion.getUsageLimit() != null && promotion.getUsedCount() >= promotion.getUsageLimit()) {
            throw new IllegalStateException("活动已达到使用上限");
        }
        
        if (!"active".equals(promotion.getStatus())) {
            throw new IllegalStateException("活动未启用");
        }
        
        LocalDateTime now = LocalDateTime.now();
        if (now.isBefore(promotion.getStartTime()) || now.isAfter(promotion.getEndTime())) {
            throw new IllegalStateException("活动不在有效期内");
        }
        
        promotion.setUsedCount(promotion.getUsedCount() + 1);
        promotion.setUpdatedAt(LocalDateTime.now());
        shopPromotionMapper.updateById(promotion);
    }

    // ==================== 公告管理 ====================
    
    @Override
    public List<ShopAnnouncement> getAnnouncements(Long merchantId) {
        LambdaQueryWrapper<ShopAnnouncement> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShopAnnouncement::getMerchantId, merchantId)
                .orderByDesc(ShopAnnouncement::getIsTop)
                .orderByDesc(ShopAnnouncement::getPriority)
                .orderByDesc(ShopAnnouncement::getCreatedAt);
        return shopAnnouncementMapper.selectList(wrapper);
    }

    @Override
    public List<ShopAnnouncement> getPublishedAnnouncements(Long merchantId) {
        LambdaQueryWrapper<ShopAnnouncement> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShopAnnouncement::getMerchantId, merchantId)
                .eq(ShopAnnouncement::getStatus, "published")
                .orderByDesc(ShopAnnouncement::getIsTop)
                .orderByDesc(ShopAnnouncement::getPriority)
                .orderByDesc(ShopAnnouncement::getPublishTime);
        return shopAnnouncementMapper.selectList(wrapper);
    }

    @Override
    public ShopAnnouncement getAnnouncementById(Long announcementId) {
        ShopAnnouncement announcement = shopAnnouncementMapper.selectById(announcementId);
        if (announcement == null) {
            throw new ResourceNotFoundException("公告不存在");
        }
        return announcement;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ShopAnnouncement addAnnouncement(ShopAnnouncement announcement) {
        if (announcement == null || announcement.getMerchantId() == null) {
            throw new IllegalArgumentException("商家 ID 不能为空");
        }
        
        if (announcement.getPriority() == null) {
            announcement.setPriority(0);
        }
        
        if (announcement.getIsTop() == null) {
            announcement.setIsTop(false);
        }
        
        announcement.setStatus("draft");
        announcement.setCreatedAt(LocalDateTime.now());
        announcement.setUpdatedAt(LocalDateTime.now());
        shopAnnouncementMapper.insert(announcement);
        return announcement;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ShopAnnouncement updateAnnouncement(ShopAnnouncement announcement) {
        if (announcement == null || announcement.getId() == null) {
            throw new IllegalArgumentException("公告信息不能为空");
        }
        
        ShopAnnouncement existing = shopAnnouncementMapper.selectById(announcement.getId());
        if (existing == null) {
            throw new ResourceNotFoundException("公告不存在");
        }
        
        announcement.setUpdatedAt(LocalDateTime.now());
        shopAnnouncementMapper.updateById(announcement);
        return announcement;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void deleteAnnouncement(Long announcementId) {
        ShopAnnouncement announcement = shopAnnouncementMapper.selectById(announcementId);
        if (announcement == null) {
            throw new ResourceNotFoundException("公告不存在");
        }
        shopAnnouncementMapper.deleteById(announcementId);
    }

    @Override
    public Page<ShopAnnouncement> getAnnouncementsPage(Long merchantId, int page, int size) {
        Page<ShopAnnouncement> resultPage = new Page<>(page, size);
        LambdaQueryWrapper<ShopAnnouncement> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShopAnnouncement::getMerchantId, merchantId)
                .orderByDesc(ShopAnnouncement::getIsTop)
                .orderByDesc(ShopAnnouncement::getPriority)
                .orderByDesc(ShopAnnouncement::getCreatedAt);
        return shopAnnouncementMapper.selectPage(resultPage, wrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void publishAnnouncement(Long announcementId) {
        ShopAnnouncement announcement = shopAnnouncementMapper.selectById(announcementId);
        if (announcement == null) {
            throw new ResourceNotFoundException("公告不存在");
        }
        
        announcement.setStatus("published");
        announcement.setPublishTime(LocalDateTime.now());
        announcement.setUpdatedAt(LocalDateTime.now());
        shopAnnouncementMapper.updateById(announcement);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void unpublishAnnouncement(Long announcementId) {
        ShopAnnouncement announcement = shopAnnouncementMapper.selectById(announcementId);
        if (announcement == null) {
            throw new ResourceNotFoundException("公告不存在");
        }
        
        announcement.setStatus("draft");
        announcement.setUpdatedAt(LocalDateTime.now());
        shopAnnouncementMapper.updateById(announcement);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void topAnnouncement(Long announcementId, Boolean isTop) {
        ShopAnnouncement announcement = shopAnnouncementMapper.selectById(announcementId);
        if (announcement == null) {
            throw new ResourceNotFoundException("公告不存在");
        }
        
        announcement.setIsTop(isTop);
        announcement.setUpdatedAt(LocalDateTime.now());
        shopAnnouncementMapper.updateById(announcement);
    }
}
