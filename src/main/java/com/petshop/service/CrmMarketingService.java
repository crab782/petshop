package com.petshop.service;

import com.petshop.entity.CrmCoupon;
import com.petshop.entity.CrmCouponInstance;
import com.petshop.entity.CrmMarketingCampaign;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Map;

public interface CrmMarketingService {

    CrmMarketingCampaign getCampaignById(Integer id);

    List<CrmMarketingCampaign> getAllCampaigns();

    org.springframework.data.domain.Page<CrmMarketingCampaign> getCampaigns(Pageable pageable);

    org.springframework.data.domain.Page<CrmMarketingCampaign> searchCampaigns(String keyword, String type, String status, Pageable pageable);

    CrmMarketingCampaign createCampaign(CrmMarketingCampaign campaign);

    CrmMarketingCampaign updateCampaign(CrmMarketingCampaign campaign);

    void deleteCampaign(Integer id);

    void batchDeleteCampaigns(List<Integer> ids);

    CrmMarketingCampaign activateCampaign(Integer id);

    CrmMarketingCampaign deactivateCampaign(Integer id);

    CrmCoupon getCouponById(Integer id);

    List<CrmCoupon> getAllCoupons();

    org.springframework.data.domain.Page<CrmCoupon> getCoupons(Pageable pageable);

    org.springframework.data.domain.Page<CrmCoupon> searchCoupons(String keyword, String type, String status, Pageable pageable);

    CrmCoupon createCoupon(CrmCoupon coupon);

    CrmCoupon updateCoupon(CrmCoupon coupon);

    void deleteCoupon(Integer id);

    void batchDeleteCoupons(List<Integer> ids);

    CrmCoupon enableCoupon(Integer id);

    CrmCoupon disableCoupon(Integer id);

    CrmCouponInstance getCouponInstanceById(Integer id);

    List<CrmCouponInstance> getUserCoupons(Integer userId);

    List<CrmCouponInstance> getAvailableCoupons(Integer userId);

    CrmCouponInstance issueCouponToUser(Integer couponId, Integer userId);

    void issueCouponToUsers(Integer couponId, List<Integer> userIds);

    CrmCouponInstance useCoupon(Integer instanceId);

    List<CrmCouponInstance> getCouponInstances(Integer couponId);

    Map<String, Object> getCouponStatistics(Integer couponId);

    Map<String, Object> getCampaignStatistics(Integer campaignId);

    Map<String, Object> getMarketingOverview();

    List<CrmMarketingCampaign> getActiveCampaigns();

    List<CrmCoupon> getAvailableCoupons();

    CrmCouponInstance checkAndUseCoupon(Integer userId, Integer couponId, java.math.BigDecimal orderAmount);

    Map<String, Object> analyzeCampaignEffectiveness(Integer campaignId);

    void autoExpireCoupons();

    void autoStartCampaigns();

    void autoEndCampaigns();
}
