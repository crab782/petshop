package com.petshop.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.ShopAnnouncement;
import com.petshop.entity.ShopAppointmentRule;
import com.petshop.entity.ShopPromotion;
import com.petshop.entity.ShopSetting;

import java.util.List;

/**
 * 店铺设置服务接口
 */
public interface ShopSettingService {

    // ==================== 店铺设置管理 ====================
    
    /**
     * 获取店铺设置
     */
    ShopSetting getSetting(Long merchantId, String settingKey);

    /**
     * 获取店铺所有设置
     */
    List<ShopSetting> getAllSettings(Long merchantId);

    /**
     * 更新店铺设置
     */
    void updateSetting(Long merchantId, String settingKey, String settingValue);

    /**
     * 批量更新设置
     */
    void batchUpdateSettings(Long merchantId, List<ShopSetting> settings);

    // ==================== 定价管理 ====================
    
    /**
     * 获取定价规则
     */
    ShopSetting getPricingRule(Long merchantId, String serviceType);

    /**
     * 更新定价规则
     */
    void updatePricingRule(Long merchantId, String serviceType, String pricingData);

    /**
     * 获取所有定价规则
     */
    List<ShopSetting> getAllPricingRules(Long merchantId);

    // ==================== 预约规则管理 ====================
    
    /**
     * 获取预约规则列表
     */
    List<ShopAppointmentRule> getAppointmentRules(Long merchantId);

    /**
     * 获取预约规则详情
     */
    ShopAppointmentRule getAppointmentRuleById(Long ruleId);

    /**
     * 添加预约规则
     */
    ShopAppointmentRule addAppointmentRule(ShopAppointmentRule rule);

    /**
     * 更新预约规则
     */
    ShopAppointmentRule updateAppointmentRule(ShopAppointmentRule rule);

    /**
     * 删除预约规则
     */
    void deleteAppointmentRule(Long ruleId);

    /**
     * 分页查询预约规则
     */
    Page<ShopAppointmentRule> getAppointmentRulesPage(Long merchantId, int page, int size);

    /**
     * 启用/禁用预约规则
     */
    void toggleAppointmentRuleStatus(Long ruleId, String status);

    // ==================== 优惠活动管理 ====================
    
    /**
     * 获取优惠活动列表
     */
    List<ShopPromotion> getPromotions(Long merchantId);

    /**
     * 获取进行中的优惠活动
     */
    List<ShopPromotion> getActivePromotions(Long merchantId);

    /**
     * 获取优惠活动详情
     */
    ShopPromotion getPromotionById(Long promotionId);

    /**
     * 添加优惠活动
     */
    ShopPromotion addPromotion(ShopPromotion promotion);

    /**
     * 更新优惠活动
     */
    ShopPromotion updatePromotion(ShopPromotion promotion);

    /**
     * 删除优惠活动
     */
    void deletePromotion(Long promotionId);

    /**
     * 分页查询优惠活动
     */
    Page<ShopPromotion> getPromotionsPage(Long merchantId, int page, int size);

    /**
     * 启用/禁用优惠活动
     */
    void togglePromotionStatus(Long promotionId, String status);

    /**
     * 使用优惠活动
     */
    void usePromotion(Long promotionId);

    // ==================== 公告管理 ====================
    
    /**
     * 获取店铺公告列表
     */
    List<ShopAnnouncement> getAnnouncements(Long merchantId);

    /**
     * 获取已发布的公告列表
     */
    List<ShopAnnouncement> getPublishedAnnouncements(Long merchantId);

    /**
     * 获取公告详情
     */
    ShopAnnouncement getAnnouncementById(Long announcementId);

    /**
     * 添加公告
     */
    ShopAnnouncement addAnnouncement(ShopAnnouncement announcement);

    /**
     * 更新公告
     */
    ShopAnnouncement updateAnnouncement(ShopAnnouncement announcement);

    /**
     * 删除公告
     */
    void deleteAnnouncement(Long announcementId);

    /**
     * 分页查询公告
     */
    Page<ShopAnnouncement> getAnnouncementsPage(Long merchantId, int page, int size);

    /**
     * 发布公告
     */
    void publishAnnouncement(Long announcementId);

    /**
     * 下架公告
     */
    void unpublishAnnouncement(Long announcementId);

    /**
     * 置顶公告
     */
    void topAnnouncement(Long announcementId, Boolean isTop);
}
