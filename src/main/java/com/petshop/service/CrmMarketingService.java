package com.petshop.service;

import com.petshop.dto.CampaignDTO;
import com.petshop.dto.CouponDTO;
import com.petshop.entity.CrmCoupon;
import com.petshop.entity.CrmCouponInstance;
import com.petshop.entity.CrmMarketingCampaign;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public interface CrmMarketingService {

    CrmMarketingCampaign getCampaignById(Integer id);

    CampaignDTO getCampaignById(Integer id, Integer merchantId);

    List<CrmMarketingCampaign> getAllCampaigns();

    Page<CrmMarketingCampaign> getCampaigns(Pageable pageable);

    Page<CampaignDTO> getCampaigns(Integer merchantId, String keyword, String status, LocalDate startDate, LocalDate endDate, Pageable pageable);

    Page<CrmMarketingCampaign> searchCampaigns(String keyword, String type, String status, Pageable pageable);

    CrmMarketingCampaign createCampaign(CrmMarketingCampaign campaign);

    CampaignDTO createCampaign(CampaignDTO campaignDTO, Integer merchantId);

    CrmMarketingCampaign updateCampaign(CrmMarketingCampaign campaign);

    CampaignDTO updateCampaign(Integer id, CampaignDTO campaignDTO, Integer merchantId);

    void deleteCampaign(Integer id);

    boolean deleteCampaign(Integer id, Integer merchantId);

    void batchDeleteCampaigns(List<Integer> ids);

    CrmMarketingCampaign activateCampaign(Integer id);

    CrmMarketingCampaign deactivateCampaign(Integer id);

    CrmCoupon getCouponById(Integer id);

    CouponDTO getCouponById(Integer id, Integer merchantId);

    List<CrmCoupon> getAllCoupons();

    org.springframework.data.domain.Page<CrmCoupon> getCoupons(Pageable pageable);

    org.springframework.data.domain.Page<CrmCoupon> getCoupons(Integer merchantId, String status, Pageable pageable);

    org.springframework.data.domain.Page<CouponDTO> getCoupons(Integer merchantId, String keyword, String status, Pageable pageable);

    org.springframework.data.domain.Page<CrmCoupon> searchCoupons(String keyword, String type, String status, Pageable pageable);

    CrmCoupon createCoupon(CrmCoupon coupon);

    CouponDTO createCoupon(CouponDTO couponDTO, Integer merchantId);

    CrmCoupon updateCoupon(CrmCoupon coupon);

    CouponDTO updateCoupon(Integer id, CouponDTO couponDTO, Integer merchantId);

    void deleteCoupon(Integer id);

    boolean deleteCoupon(Integer id, Integer merchantId);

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

    Map<String, Object> getMarketingStats(Integer merchantId, LocalDate start, LocalDate end);

    Map<String, Object> batchDistributeCoupon(Integer couponId, List<Integer> memberIds, Integer merchantId);

    byte[] exportCampaigns(Integer merchantId, String keyword, String status, LocalDate startDate, LocalDate endDate, String format);

    List<CrmMarketingCampaign> getActiveCampaigns();

    List<CrmCoupon> getAvailableCoupons();

    CrmCouponInstance checkAndUseCoupon(Integer userId, Integer couponId, java.math.BigDecimal orderAmount);

    Map<String, Object> analyzeCampaignEffectiveness(Integer campaignId);

    void autoExpireCoupons();

    void autoStartCampaigns();

    void autoEndCampaigns();
}
