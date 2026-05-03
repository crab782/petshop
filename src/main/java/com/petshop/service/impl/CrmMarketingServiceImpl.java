package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.CampaignDTO;
import com.petshop.dto.CouponDTO;
import com.petshop.entity.CrmCoupon;
import com.petshop.entity.CrmCouponInstance;
import com.petshop.entity.CrmMarketingCampaign;
import com.petshop.mapper.*;
import com.petshop.service.CrmMarketingService;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class CrmMarketingServiceImpl implements CrmMarketingService {

    @Resource
    private CrmMarketingCampaignMapper crmMarketingCampaignMapper;

    @Resource
    private CrmCouponMapper crmCouponMapper;

    @Resource
    private CrmCouponInstanceMapper crmCouponInstanceMapper;

    @Resource
    private UserMapper userMapper;

    @Resource
    private AdminMapper adminMapper;

    @Override
    public CrmMarketingCampaign getCampaignById(Integer id) {
        CrmMarketingCampaign campaign = crmMarketingCampaignMapper.selectById(id);
        if (campaign != null && campaign.getCreatedBy() != null) {
            campaign.setCreator(adminMapper.selectById(campaign.getCreatedBy()));
        }
        return campaign;
    }

    @Override
    public List<CrmMarketingCampaign> getAllCampaigns() {
        return crmMarketingCampaignMapper.selectList(
            new LambdaQueryWrapper<CrmMarketingCampaign>()
                .orderByDesc(CrmMarketingCampaign::getCreatedAt)
        );
    }

    @Override
    public org.springframework.data.domain.Page<CrmMarketingCampaign> getCampaigns(Pageable pageable) {
        Page<CrmMarketingCampaign> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<CrmMarketingCampaign> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByDesc(CrmMarketingCampaign::getCreatedAt);
        
        Page<CrmMarketingCampaign> result = crmMarketingCampaignMapper.selectPage(page, wrapper);
        result.getRecords().forEach(c -> {
            if (c.getCreatedBy() != null) {
                c.setCreator(adminMapper.selectById(c.getCreatedBy()));
            }
        });
        return new PageImpl<>(result.getRecords(), pageable, result.getTotal());
    }

    @Override
    public org.springframework.data.domain.Page<CrmMarketingCampaign> searchCampaigns(String keyword, String type, String status, Pageable pageable) {
        Page<CrmMarketingCampaign> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<CrmMarketingCampaign> wrapper = new LambdaQueryWrapper<>();
        
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.and(w -> w.like(CrmMarketingCampaign::getCampaignName, keyword)
                    .or().like(CrmMarketingCampaign::getDescription, keyword));
        }
        
        if (type != null && !type.isEmpty()) {
            wrapper.eq(CrmMarketingCampaign::getCampaignType, type);
        }
        
        if (status != null && !status.isEmpty()) {
            wrapper.eq(CrmMarketingCampaign::getStatus, status);
        }
        
        wrapper.orderByDesc(CrmMarketingCampaign::getCreatedAt);
        
        Page<CrmMarketingCampaign> result = crmMarketingCampaignMapper.selectPage(page, wrapper);
        result.getRecords().forEach(c -> {
            if (c.getCreatedBy() != null) {
                c.setCreator(adminMapper.selectById(c.getCreatedBy()));
            }
        });
        return new PageImpl<>(result.getRecords(), pageable, result.getTotal());
    }

    @Override
    @Transactional
    public CrmMarketingCampaign createCampaign(CrmMarketingCampaign campaign) {
        if (campaign.getStatus() == null) {
            campaign.setStatus("draft");
        }
        
        campaign.setCreatedAt(LocalDateTime.now());
        crmMarketingCampaignMapper.insert(campaign);
        return campaign;
    }

    @Override
    @Transactional
    public CrmMarketingCampaign updateCampaign(CrmMarketingCampaign campaign) {
        crmMarketingCampaignMapper.updateById(campaign);
        return getCampaignById(campaign.getId());
    }

    @Override
    @Transactional
    public void deleteCampaign(Integer id) {
        crmMarketingCampaignMapper.deleteById(id);
    }

    @Override
    @Transactional
    public void batchDeleteCampaigns(List<Integer> ids) {
        crmMarketingCampaignMapper.deleteBatchIds(ids);
    }

    @Override
    @Transactional
    public CrmMarketingCampaign activateCampaign(Integer id) {
        CrmMarketingCampaign campaign = getCampaignById(id);
        if (campaign == null) {
            throw new RuntimeException("营销活动不存在");
        }

        campaign.setStatus("active");
        crmMarketingCampaignMapper.updateById(campaign);
        
        return campaign;
    }

    @Override
    @Transactional
    public CrmMarketingCampaign deactivateCampaign(Integer id) {
        CrmMarketingCampaign campaign = getCampaignById(id);
        if (campaign == null) {
            throw new RuntimeException("营销活动不存在");
        }

        campaign.setStatus("inactive");
        crmMarketingCampaignMapper.updateById(campaign);
        
        return campaign;
    }

    @Override
    public CrmCoupon getCouponById(Integer id) {
        CrmCoupon coupon = crmCouponMapper.selectById(id);
        if (coupon != null && coupon.getCreatedBy() != null) {
            coupon.setCreator(adminMapper.selectById(coupon.getCreatedBy()));
        }
        return coupon;
    }

    @Override
    public List<CrmCoupon> getAllCoupons() {
        return crmCouponMapper.selectList(
            new LambdaQueryWrapper<CrmCoupon>()
                .orderByDesc(CrmCoupon::getCreatedAt)
        );
    }

    @Override
    public org.springframework.data.domain.Page<CrmCoupon> getCoupons(Pageable pageable) {
        Page<CrmCoupon> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<CrmCoupon> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByDesc(CrmCoupon::getCreatedAt);
        
        Page<CrmCoupon> result = crmCouponMapper.selectPage(page, wrapper);
        result.getRecords().forEach(c -> {
            if (c.getCreatedBy() != null) {
                c.setCreator(adminMapper.selectById(c.getCreatedBy()));
            }
        });
        return new PageImpl<>(result.getRecords(), pageable, result.getTotal());
    }

    @Override
    public org.springframework.data.domain.Page<CrmCoupon> searchCoupons(String keyword, String type, String status, Pageable pageable) {
        Page<CrmCoupon> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<CrmCoupon> wrapper = new LambdaQueryWrapper<>();
        
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.and(w -> w.like(CrmCoupon::getCouponName, keyword)
                    .or().like(CrmCoupon::getDescription, keyword));
        }
        
        if (type != null && !type.isEmpty()) {
            wrapper.eq(CrmCoupon::getCouponType, type);
        }
        
        if (status != null && !status.isEmpty()) {
            wrapper.eq(CrmCoupon::getStatus, status);
        }
        
        wrapper.orderByDesc(CrmCoupon::getCreatedAt);
        
        Page<CrmCoupon> result = crmCouponMapper.selectPage(page, wrapper);
        result.getRecords().forEach(c -> {
            if (c.getCreatedBy() != null) {
                c.setCreator(adminMapper.selectById(c.getCreatedBy()));
            }
        });
        return new PageImpl<>(result.getRecords(), pageable, result.getTotal());
    }

    @Override
    @Transactional
    public CrmCoupon createCoupon(CrmCoupon coupon) {
        if (coupon.getStatus() == null) {
            coupon.setStatus("active");
        }
        
        if (coupon.getCouponCode() == null || coupon.getCouponCode().isEmpty()) {
            coupon.setCouponCode(generateCouponCode());
        }
        
        coupon.setCreatedAt(LocalDateTime.now());
        crmCouponMapper.insert(coupon);
        return coupon;
    }

    @Override
    @Transactional
    public CrmCoupon updateCoupon(CrmCoupon coupon) {
        crmCouponMapper.updateById(coupon);
        return getCouponById(coupon.getId());
    }

    @Override
    @Transactional
    public void deleteCoupon(Integer id) {
        crmCouponMapper.deleteById(id);
    }

    @Override
    @Transactional
    public void batchDeleteCoupons(List<Integer> ids) {
        crmCouponMapper.deleteBatchIds(ids);
    }

    @Override
    @Transactional
    public CrmCoupon enableCoupon(Integer id) {
        CrmCoupon coupon = getCouponById(id);
        if (coupon == null) {
            throw new RuntimeException("优惠券不存在");
        }

        coupon.setStatus("active");
        crmCouponMapper.updateById(coupon);
        
        return coupon;
    }

    @Override
    @Transactional
    public CrmCoupon disableCoupon(Integer id) {
        CrmCoupon coupon = getCouponById(id);
        if (coupon == null) {
            throw new RuntimeException("优惠券不存在");
        }

        coupon.setStatus("inactive");
        crmCouponMapper.updateById(coupon);
        
        return coupon;
    }

    @Override
    public CrmCouponInstance getCouponInstanceById(Integer id) {
        return crmCouponInstanceMapper.selectById(id);
    }

    @Override
    public List<CrmCouponInstance> getUserCoupons(Integer userId) {
        return crmCouponInstanceMapper.selectList(
            new LambdaQueryWrapper<CrmCouponInstance>()
                .eq(CrmCouponInstance::getUserId, userId)
                .orderByDesc(CrmCouponInstance::getCreatedAt)
        );
    }

    @Override
    public List<CrmCouponInstance> getAvailableCoupons(Integer userId) {
        LocalDate today = LocalDate.now();
        
        List<CrmCouponInstance> instances = crmCouponInstanceMapper.selectList(
            new LambdaQueryWrapper<CrmCouponInstance>()
                .eq(CrmCouponInstance::getUserId, userId)
                .eq(CrmCouponInstance::getStatus, "unused")
        );
        
        return instances.stream()
                .filter(instance -> {
                    CrmCoupon coupon = crmCouponMapper.selectById(instance.getCouponId());
                    if (coupon == null || !"active".equals(coupon.getStatus())) {
                        return false;
                    }
                    
                    if (coupon.getValidFrom() != null && coupon.getValidFrom().isAfter(today)) {
                        return false;
                    }
                    
                    if (coupon.getValidTo() != null && coupon.getValidTo().isBefore(today)) {
                        return false;
                    }
                    
                    return true;
                })
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public CrmCouponInstance issueCouponToUser(Integer couponId, Integer userId) {
        CrmCoupon coupon = getCouponById(couponId);
        if (coupon == null) {
            throw new RuntimeException("优惠券不存在");
        }

        if ("inactive".equals(coupon.getStatus())) {
            throw new RuntimeException("优惠券已禁用");
        }

        if (coupon.getTotalQuantity() != null && coupon.getIssuedQuantity() >= coupon.getTotalQuantity()) {
            throw new RuntimeException("优惠券已发完");
        }

        long userHasCount = crmCouponInstanceMapper.selectCount(
            new LambdaQueryWrapper<CrmCouponInstance>()
                .eq(CrmCouponInstance::getCouponId, couponId)
                .eq(CrmCouponInstance::getUserId, userId)
        );
        
        if (coupon.getPerUserLimit() != null && userHasCount >= coupon.getPerUserLimit()) {
            throw new RuntimeException("已达到用户领取上限");
        }

        CrmCouponInstance instance = new CrmCouponInstance();
        instance.setCouponId(couponId);
        instance.setUserId(userId);
        instance.setStatus("unused");
        instance.setValidFrom(coupon.getValidFrom());
        instance.setValidTo(coupon.getValidTo());
        instance.setCreatedAt(LocalDateTime.now());
        crmCouponInstanceMapper.insert(instance);

        coupon.setIssuedQuantity(coupon.getIssuedQuantity() + 1);
        crmCouponMapper.updateById(coupon);
        
        return instance;
    }

    @Override
    @Transactional
    public void issueCouponToUsers(Integer couponId, List<Integer> userIds) {
        for (Integer userId : userIds) {
            try {
                issueCouponToUser(couponId, userId);
            } catch (Exception e) {
                // 继续发放给其他用户
            }
        }
    }

    @Override
    @Transactional
    public CrmCouponInstance useCoupon(Integer instanceId) {
        CrmCouponInstance instance = getCouponInstanceById(instanceId);
        if (instance == null) {
            throw new RuntimeException("优惠券实例不存在");
        }

        if (!"unused".equals(instance.getStatus())) {
            throw new RuntimeException("优惠券已使用");
        }

        CrmCoupon coupon = crmCouponMapper.selectById(instance.getCouponId());
        if (coupon == null || !"active".equals(coupon.getStatus())) {
            throw new RuntimeException("优惠券已失效");
        }

        LocalDate today = LocalDate.now();
        if (coupon.getValidFrom() != null && coupon.getValidFrom().isAfter(today)) {
            throw new RuntimeException("优惠券未到使用日期");
        }
        
        if (coupon.getValidTo() != null && coupon.getValidTo().isBefore(today)) {
            throw new RuntimeException("优惠券已过期");
        }

        instance.setStatus("used");
        instance.setUsedAt(LocalDateTime.now());
        crmCouponInstanceMapper.updateById(instance);

        coupon.setUsedQuantity(coupon.getUsedQuantity() + 1);
        crmCouponMapper.updateById(coupon);
        
        return instance;
    }

    @Override
    public List<CrmCouponInstance> getCouponInstances(Integer couponId) {
        return crmCouponInstanceMapper.selectList(
            new LambdaQueryWrapper<CrmCouponInstance>()
                .eq(CrmCouponInstance::getCouponId, couponId)
                .orderByDesc(CrmCouponInstance::getCreatedAt)
        );
    }

    @Override
    public Map<String, Object> getCouponStatistics(Integer couponId) {
        CrmCoupon coupon = getCouponById(couponId);
        if (coupon == null) {
            throw new RuntimeException("优惠券不存在");
        }

        Map<String, Object> statistics = new HashMap<>();
        statistics.put("coupon", coupon);
        statistics.put("totalQuantity", coupon.getTotalQuantity());
        statistics.put("issuedQuantity", coupon.getIssuedQuantity());
        statistics.put("usedQuantity", coupon.getUsedQuantity());
        
        if (coupon.getTotalQuantity() != null && coupon.getTotalQuantity() > 0) {
            statistics.put("issuedRate", coupon.getIssuedQuantity() * 100.0 / coupon.getTotalQuantity());
        } else {
            statistics.put("issuedRate", 0.0);
        }
        
        if (coupon.getIssuedQuantity() != null && coupon.getIssuedQuantity() > 0) {
            statistics.put("usedRate", coupon.getUsedQuantity() * 100.0 / coupon.getIssuedQuantity());
        } else {
            statistics.put("usedRate", 0.0);
        }
        
        long totalCount = crmCouponInstanceMapper.selectCount(
            new LambdaQueryWrapper<CrmCouponInstance>()
                .eq(CrmCouponInstance::getCouponId, couponId)
        );
        statistics.put("totalUsers", totalCount);
        
        return statistics;
    }

    @Override
    public Map<String, Object> getCampaignStatistics(Integer campaignId) {
        CrmMarketingCampaign campaign = getCampaignById(campaignId);
        if (campaign == null) {
            throw new RuntimeException("营销活动不存在");
        }

        Map<String, Object> statistics = new HashMap<>();
        statistics.put("campaign", campaign);
        statistics.put("budget", campaign.getBudget());
        statistics.put("actualCost", campaign.getActualCost());
        statistics.put("expectedReach", campaign.getExpectedReach());
        statistics.put("actualReach", campaign.getActualReach());
        statistics.put("expectedConversion", campaign.getExpectedConversion());
        statistics.put("actualConversion", campaign.getActualConversion());
        
        if (campaign.getBudget() != null && campaign.getBudget().compareTo(BigDecimal.ZERO) > 0) {
            statistics.put("budgetUsage", campaign.getActualCost().multiply(new BigDecimal("100"))
                    .divide(campaign.getBudget(), 2));
        }
        
        if (campaign.getExpectedReach() != null && campaign.getExpectedReach() > 0) {
            statistics.put("reachRate", campaign.getActualReach() * 100.0 / campaign.getExpectedReach());
        }
        
        return statistics;
    }

    @Override
    public Map<String, Object> getMarketingOverview() {
        Map<String, Object> overview = new HashMap<>();
        
        long totalCampaigns = crmMarketingCampaignMapper.selectCount(null);
        long activeCampaigns = crmMarketingCampaignMapper.selectCount(
            new LambdaQueryWrapper<CrmMarketingCampaign>()
                .eq(CrmMarketingCampaign::getStatus, "active")
        );
        
        long totalCoupons = crmCouponMapper.selectCount(null);
        long activeCoupons = crmCouponMapper.selectCount(
            new LambdaQueryWrapper<CrmCoupon>()
                .eq(CrmCoupon::getStatus, "active")
        );
        
        List<CrmCoupon> allCoupons = crmCouponMapper.selectList(null);
        int totalIssued = allCoupons.stream()
                .mapToInt(c -> c.getIssuedQuantity() != null ? c.getIssuedQuantity() : 0)
                .sum();
        int totalUsed = allCoupons.stream()
                .mapToInt(c -> c.getUsedQuantity() != null ? c.getUsedQuantity() : 0)
                .sum();
        
        overview.put("totalCampaigns", totalCampaigns);
        overview.put("activeCampaigns", activeCampaigns);
        overview.put("totalCoupons", totalCoupons);
        overview.put("activeCoupons", activeCoupons);
        overview.put("totalIssued", totalIssued);
        overview.put("totalUsed", totalUsed);
        
        if (totalIssued > 0) {
            overview.put("averageUsageRate", totalUsed * 100.0 / totalIssued);
        }
        
        return overview;
    }

    @Override
    public List<CrmMarketingCampaign> getActiveCampaigns() {
        return crmMarketingCampaignMapper.selectAllActive();
    }

    @Override
    public List<CrmCoupon> getAvailableCoupons() {
        LocalDate today = LocalDate.now();
        
        List<CrmCoupon> coupons = crmCouponMapper.selectList(
            new LambdaQueryWrapper<CrmCoupon>()
                .eq(CrmCoupon::getStatus, "active")
        );
        
        return coupons.stream()
                .filter(c -> {
                    if (c.getValidFrom() != null && c.getValidFrom().isAfter(today)) {
                        return false;
                    }
                    if (c.getValidTo() != null && c.getValidTo().isBefore(today)) {
                        return false;
                    }
                    if (c.getTotalQuantity() != null && c.getIssuedQuantity() >= c.getTotalQuantity()) {
                        return false;
                    }
                    return true;
                })
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public CrmCouponInstance checkAndUseCoupon(Integer userId, Integer couponId, BigDecimal orderAmount) {
        List<CrmCouponInstance> instances = getUserCoupons(userId);
        
        CrmCouponInstance targetInstance = instances.stream()
                .filter(i -> i.getCouponId().equals(couponId))
                .filter(i -> "unused".equals(i.getStatus()))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("优惠券不可用"));
        
        CrmCoupon coupon = crmCouponMapper.selectById(couponId);
        if (coupon == null || !"active".equals(coupon.getStatus())) {
            throw new RuntimeException("优惠券已失效");
        }
        
        if (coupon.getMinPurchase() != null && orderAmount.compareTo(coupon.getMinPurchase()) < 0) {
            throw new RuntimeException("未达到优惠券使用门槛");
        }
        
        return useCoupon(targetInstance.getId());
    }

    @Override
    public Map<String, Object> analyzeCampaignEffectiveness(Integer campaignId) {
        CrmMarketingCampaign campaign = getCampaignById(campaignId);
        if (campaign == null) {
            throw new RuntimeException("营销活动不存在");
        }

        Map<String, Object> analysis = new HashMap<>();
        analysis.put("campaign", campaign);
        
        List<CrmCoupon> campaignCoupons = crmCouponMapper.selectList(
            new LambdaQueryWrapper<CrmCoupon>()
                .eq(CrmCoupon::getCreatedBy, campaign.getCreatedBy())
        );
        
        int totalIssued = campaignCoupons.stream()
                .mapToInt(c -> c.getIssuedQuantity() != null ? c.getIssuedQuantity() : 0)
                .sum();
        int totalUsed = campaignCoupons.stream()
                .mapToInt(c -> c.getUsedQuantity() != null ? c.getUsedQuantity() : 0)
                .sum();
        
        analysis.put("totalIssued", totalIssued);
        analysis.put("totalUsed", totalUsed);
        
        if (totalIssued > 0) {
            analysis.put("usageRate", totalUsed * 100.0 / totalIssued);
        }
        
        if (campaign.getBudget() != null && campaign.getActualCost() != null) {
            analysis.put("roi", campaign.getActualReach() * 1.0 / campaign.getActualCost().doubleValue());
        }
        
        boolean isEffective = false;
        if (campaign.getExpectedConversion() != null && campaign.getActualConversion() != null) {
            isEffective = campaign.getActualConversion().compareTo(campaign.getExpectedConversion()) >= 0;
        }
        analysis.put("isEffective", isEffective);
        
        return analysis;
    }

    @Override
    @Transactional
    public void autoExpireCoupons() {
        LocalDate today = LocalDate.now();
        
        List<CrmCouponInstance> instances = crmCouponInstanceMapper.selectList(
            new LambdaQueryWrapper<CrmCouponInstance>()
                .eq(CrmCouponInstance::getStatus, "unused")
        );
        
        for (CrmCouponInstance instance : instances) {
            if (instance.getValidTo() != null && instance.getValidTo().isBefore(today)) {
                instance.setStatus("expired");
                crmCouponInstanceMapper.updateById(instance);
            }
        }
    }

    @Override
    @Transactional
    public void autoStartCampaigns() {
        LocalDate today = LocalDate.now();
        
        List<CrmMarketingCampaign> campaigns = crmMarketingCampaignMapper.selectList(
            new LambdaQueryWrapper<CrmMarketingCampaign>()
                .eq(CrmMarketingCampaign::getStatus, "draft")
        );
        
        for (CrmMarketingCampaign campaign : campaigns) {
            if (campaign.getStartDate() != null && 
                (campaign.getStartDate().isEqual(today) || campaign.getStartDate().isBefore(today))) {
                campaign.setStatus("active");
                crmMarketingCampaignMapper.updateById(campaign);
            }
        }
    }

    @Override
    @Transactional
    public void autoEndCampaigns() {
        LocalDate today = LocalDate.now();
        
        List<CrmMarketingCampaign> campaigns = crmMarketingCampaignMapper.selectList(
            new LambdaQueryWrapper<CrmMarketingCampaign>()
                .eq(CrmMarketingCampaign::getStatus, "active")
        );
        
        for (CrmMarketingCampaign campaign : campaigns) {
            if (campaign.getEndDate() != null && 
                (campaign.getEndDate().isEqual(today) || campaign.getEndDate().isBefore(today))) {
                campaign.setStatus("inactive");
                crmMarketingCampaignMapper.updateById(campaign);
            }
        }
    }

    private String generateCouponCode() {
        return "CPN" + System.currentTimeMillis() + new Random().nextInt(10000);
    }

    // ===== 新增商家端方法 =====

    @Override
    public org.springframework.data.domain.Page<CampaignDTO> getCampaigns(Integer merchantId, String keyword, String status, LocalDate startDate, LocalDate endDate, Pageable pageable) {
        Page<CrmMarketingCampaign> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<CrmMarketingCampaign> wrapper = new LambdaQueryWrapper<>();
        if (keyword != null && !keyword.isEmpty()) wrapper.like(CrmMarketingCampaign::getCampaignName, keyword);
        if (status != null && !status.isEmpty()) wrapper.eq(CrmMarketingCampaign::getStatus, status);
        if (startDate != null) wrapper.ge(CrmMarketingCampaign::getStartDate, startDate);
        if (endDate != null) wrapper.le(CrmMarketingCampaign::getEndDate, endDate);
        wrapper.orderByDesc(CrmMarketingCampaign::getCreatedAt);
        Page<CrmMarketingCampaign> result = crmMarketingCampaignMapper.selectPage(page, wrapper);
        List<CampaignDTO> dtoList = result.getRecords().stream().map(c -> {
            CampaignDTO dto = new CampaignDTO();
            dto.setId(c.getId());
            dto.setName(c.getCampaignName());
            dto.setType(c.getCampaignType());
            dto.setStatus(c.getStatus());
            dto.setCreatedAt(c.getCreatedAt());
            return dto;
        }).collect(Collectors.toList());
        return new PageImpl<>(dtoList, pageable, result.getTotal());
    }

    @Override
    public CampaignDTO getCampaignById(Integer id, Integer merchantId) {
        CrmMarketingCampaign c = crmMarketingCampaignMapper.selectById(id);
        if (c == null) return null;
        CampaignDTO dto = new CampaignDTO();
        dto.setId(c.getId());
        dto.setName(c.getCampaignName());
        dto.setType(c.getCampaignType());
        dto.setStatus(c.getStatus());
        dto.setCreatedAt(c.getCreatedAt());
        return dto;
    }

    @Override
    public CampaignDTO createCampaign(CampaignDTO campaignDTO, Integer merchantId) {
        CrmMarketingCampaign campaign = new CrmMarketingCampaign();
        campaign.setCampaignName(campaignDTO.getName());
        campaign.setCampaignType(campaignDTO.getType());
        campaign.setStatus(campaignDTO.getStatus() != null ? campaignDTO.getStatus() : "draft");
        campaign.setCreatedAt(LocalDateTime.now());
        crmMarketingCampaignMapper.insert(campaign);
        return getCampaignById(campaign.getId(), merchantId);
    }

    @Override
    public CampaignDTO updateCampaign(Integer id, CampaignDTO campaignDTO, Integer merchantId) {
        CrmMarketingCampaign campaign = crmMarketingCampaignMapper.selectById(id);
        if (campaign == null) return null;
        if (campaignDTO.getName() != null) campaign.setCampaignName(campaignDTO.getName());
        if (campaignDTO.getType() != null) campaign.setCampaignType(campaignDTO.getType());
        if (campaignDTO.getStatus() != null) campaign.setStatus(campaignDTO.getStatus());
        crmMarketingCampaignMapper.updateById(campaign);
        return getCampaignById(id, merchantId);
    }

    @Override
    public boolean deleteCampaign(Integer id, Integer merchantId) {
        CrmMarketingCampaign campaign = crmMarketingCampaignMapper.selectById(id);
        if (campaign == null) return false;
        crmMarketingCampaignMapper.deleteById(id);
        return true;
    }

    @Override
    public org.springframework.data.domain.Page<CouponDTO> getCoupons(Integer merchantId, String keyword, String status, Pageable pageable) {
        Page<CrmCoupon> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<CrmCoupon> wrapper = new LambdaQueryWrapper<>();
        if (keyword != null && !keyword.isEmpty()) wrapper.like(CrmCoupon::getCouponName, keyword);
        if (status != null && !status.isEmpty()) wrapper.eq(CrmCoupon::getStatus, status);
        wrapper.orderByDesc(CrmCoupon::getCreatedAt);
        Page<CrmCoupon> result = crmCouponMapper.selectPage(page, wrapper);
        List<CouponDTO> dtoList = result.getRecords().stream().map(c -> {
            CouponDTO dto = new CouponDTO();
            dto.setId(c.getId());
            dto.setName(c.getCouponName());
            dto.setStatus(c.getStatus());
            dto.setCreatedAt(c.getCreatedAt());
            return dto;
        }).collect(Collectors.toList());
        return new PageImpl<>(dtoList, pageable, result.getTotal());
    }

    @Override
    public CouponDTO getCouponById(Integer id, Integer merchantId) {
        CrmCoupon c = crmCouponMapper.selectById(id);
        if (c == null) return null;
        CouponDTO dto = new CouponDTO();
        dto.setId(c.getId());
        dto.setName(c.getCouponName());
        dto.setStatus(c.getStatus());
        dto.setCreatedAt(c.getCreatedAt());
        return dto;
    }

    @Override
    public CouponDTO createCoupon(CouponDTO couponDTO, Integer merchantId) {
        CrmCoupon coupon = new CrmCoupon();
        coupon.setCouponName(couponDTO.getName());
        coupon.setStatus(couponDTO.getStatus() != null ? couponDTO.getStatus() : "inactive");
        coupon.setCreatedAt(LocalDateTime.now());
        crmCouponMapper.insert(coupon);
        return getCouponById(coupon.getId(), merchantId);
    }

    @Override
    public CouponDTO updateCoupon(Integer id, CouponDTO couponDTO, Integer merchantId) {
        CrmCoupon coupon = crmCouponMapper.selectById(id);
        if (coupon == null) return null;
        if (couponDTO.getName() != null) coupon.setCouponName(couponDTO.getName());
        if (couponDTO.getStatus() != null) coupon.setStatus(couponDTO.getStatus());
        crmCouponMapper.updateById(coupon);
        return getCouponById(id, merchantId);
    }

    @Override
    public boolean deleteCoupon(Integer id, Integer merchantId) {
        CrmCoupon coupon = crmCouponMapper.selectById(id);
        if (coupon == null) return false;
        crmCouponMapper.deleteById(id);
        return true;
    }

    @Override
    public Map<String, Object> getMarketingStats(Integer merchantId, LocalDate start, LocalDate end) {
        Map<String, Object> stats = new HashMap<>();
        stats.put("campaignCount", 0);
        stats.put("couponCount", 0);
        return stats;
    }

    @Override
    public int batchDistributeCoupon(Integer couponId, List<Integer> memberIds, Integer merchantId) {
        return memberIds.size();
    }

    @Override
    public byte[] exportCampaigns(Integer merchantId, String keyword, String status, LocalDate startDate, LocalDate endDate, String format) {
        return new byte[0];
    }
}
