package com.petshop.controller.admin.crm;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.Admin;
import com.petshop.entity.CrmMarketingCampaign;
import com.petshop.entity.CrmCoupon;
import com.petshop.exception.UnauthorizedException;
import com.petshop.mapper.AdminMapper;
import com.petshop.service.CrmMarketingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Tag(name = "平台端 - 营销统计分析", description = "平台端营销统计分析相关接口")
@RestController
@RequestMapping("/api/admin/crm/marketing/statistics")
public class CrmMarketingStatisticsController {

    @Autowired
    private CrmMarketingService crmMarketingService;

    @Autowired
    private AdminMapper adminMapper;

    private Admin getCurrentAdmin() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())) {
            throw new UnauthorizedException("未授权访问，请先登录");
        }
        String username;
        if (authentication.getPrincipal() instanceof UserDetails) {
            username = ((UserDetails) authentication.getPrincipal()).getUsername();
        } else {
            username = authentication.getPrincipal().toString();
        }
        Admin admin = adminMapper.selectOne(new LambdaQueryWrapper<Admin>().eq(Admin::getUsername, username));
        if (admin == null) {
            throw new UnauthorizedException("管理员不存在");
        }
        return admin;
    }

    @Operation(summary = "获取活动效果分析", description = "获取指定营销活动的效果分析数据")
    @GetMapping("/{campaignId}")
    public ResponseEntity<ApiResponse<Object>> getCampaignEffectiveness(
            @Parameter(description = "活动 ID", example = "1") @PathVariable Integer campaignId) {
        getCurrentAdmin();
        
        try {
            Map<String, Object> analysis = crmMarketingService.analyzeCampaignEffectiveness(campaignId);
            return ResponseEntity.ok(ApiResponse.success(analysis));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取活动效果分析失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取 ROI 分析", description = "获取营销活动的投资回报率 (ROI) 分析")
    @GetMapping("/roi")
    public ResponseEntity<ApiResponse<Object>> getRoiAnalysis(
            @Parameter(description = "开始日期", example = "2024-01-01") @RequestParam(required = false) @org.springframework.format.annotation.DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "结束日期", example = "2024-12-31") @RequestParam(required = false) @org.springframework.format.annotation.DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        getCurrentAdmin();
        
        try {
            List<CrmMarketingCampaign> campaigns = crmMarketingService.getAllCampaigns();
            
            LocalDate start = startDate != null ? startDate : LocalDate.now().minusMonths(6);
            LocalDate end = endDate != null ? endDate : LocalDate.now();
            
            List<CrmMarketingCampaign> filteredCampaigns = campaigns.stream()
                    .filter(c -> c.getStartDate() != null && 
                           (c.getStartDate().isEqual(start) || c.getStartDate().isAfter(start)) &&
                           (c.getEndDate() == null || c.getEndDate().isEqual(end) || c.getEndDate().isBefore(end)))
                    .collect(Collectors.toList());
            
            List<Map<String, Object>> roiList = new ArrayList<>();
            BigDecimal totalBudget = BigDecimal.ZERO;
            BigDecimal totalActualCost = BigDecimal.ZERO;
            int totalReach = 0;
            
            for (CrmMarketingCampaign campaign : filteredCampaigns) {
                Map<String, Object> campaignRoi = new HashMap<>();
                campaignRoi.put("campaignId", campaign.getId());
                campaignRoi.put("campaignName", campaign.getCampaignName());
                campaignRoi.put("budget", campaign.getBudget());
                campaignRoi.put("actualCost", campaign.getActualCost());
                campaignRoi.put("actualReach", campaign.getActualReach());
                
                if (campaign.getBudget() != null && campaign.getActualCost() != null && campaign.getActualCost().compareTo(BigDecimal.ZERO) > 0) {
                    BigDecimal roi = campaign.getActualReach() != null ? 
                        BigDecimal.valueOf(campaign.getActualReach()).divide(campaign.getActualCost(), 2) : BigDecimal.ZERO;
                    campaignRoi.put("roi", roi);
                } else {
                    campaignRoi.put("roi", BigDecimal.ZERO);
                }
                
                roiList.add(campaignRoi);
                
                if (campaign.getBudget() != null) {
                    totalBudget = totalBudget.add(campaign.getBudget());
                }
                if (campaign.getActualCost() != null) {
                    totalActualCost = totalActualCost.add(campaign.getActualCost());
                }
                if (campaign.getActualReach() != null) {
                    totalReach += campaign.getActualReach();
                }
            }
            
            Map<String, Object> result = new HashMap<>();
            result.put("campaigns", roiList);
            result.put("totalBudget", totalBudget);
            result.put("totalActualCost", totalActualCost);
            result.put("totalReach", totalReach);
            
            if (totalActualCost.compareTo(BigDecimal.ZERO) > 0) {
                result.put("averageRoi", BigDecimal.valueOf(totalReach).divide(totalActualCost, 2));
            } else {
                result.put("averageRoi", BigDecimal.ZERO);
            }
            
            result.put("dateRange", Map.of(
                "startDate", start.format(DateTimeFormatter.ISO_LOCAL_DATE),
                "endDate", end.format(DateTimeFormatter.ISO_LOCAL_DATE)
            ));
            
            return ResponseEntity.ok(ApiResponse.success(result));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取 ROI 分析失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取转化率分析", description = "获取营销活动的转化率分析")
    @GetMapping("/conversion")
    public ResponseEntity<ApiResponse<Object>> getConversionAnalysis(
            @Parameter(description = "开始日期", example = "2024-01-01") @RequestParam(required = false) @org.springframework.format.annotation.DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "结束日期", example = "2024-12-31") @RequestParam(required = false) @org.springframework.format.annotation.DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        getCurrentAdmin();
        
        try {
            List<CrmMarketingCampaign> campaigns = crmMarketingService.getAllCampaigns();
            
            LocalDate start = startDate != null ? startDate : LocalDate.now().minusMonths(6);
            LocalDate end = endDate != null ? endDate : LocalDate.now();
            
            List<CrmMarketingCampaign> filteredCampaigns = campaigns.stream()
                    .filter(c -> c.getStartDate() != null && 
                           (c.getStartDate().isEqual(start) || c.getStartDate().isAfter(start)) &&
                           (c.getEndDate() == null || c.getEndDate().isEqual(end) || c.getEndDate().isBefore(end)))
                    .collect(Collectors.toList());
            
            List<Map<String, Object>> conversionList = new ArrayList<>();
            int totalExpectedReach = 0;
            int totalActualReach = 0;
            BigDecimal totalExpectedConversion = BigDecimal.ZERO;
            BigDecimal totalActualConversion = BigDecimal.ZERO;
            
            for (CrmMarketingCampaign campaign : filteredCampaigns) {
                Map<String, Object> campaignConversion = new HashMap<>();
                campaignConversion.put("campaignId", campaign.getId());
                campaignConversion.put("campaignName", campaign.getCampaignName());
                campaignConversion.put("expectedReach", campaign.getExpectedReach());
                campaignConversion.put("actualReach", campaign.getActualReach());
                campaignConversion.put("expectedConversion", campaign.getExpectedConversion());
                campaignConversion.put("actualConversion", campaign.getActualConversion());
                
                if (campaign.getExpectedReach() != null && campaign.getExpectedReach() > 0) {
                    campaignConversion.put("reachRate", 
                        campaign.getActualReach() != null ? 
                        campaign.getActualReach() * 100.0 / campaign.getExpectedReach() : 0.0);
                } else {
                    campaignConversion.put("reachRate", 0.0);
                }
                
                if (campaign.getExpectedConversion() != null && campaign.getExpectedConversion().compareTo(BigDecimal.ZERO) > 0) {
                    campaignConversion.put("conversionRate", 
                        campaign.getActualConversion() != null ? 
                        campaign.getActualConversion().multiply(new BigDecimal("100"))
                            .divide(campaign.getExpectedConversion(), 2) : BigDecimal.ZERO);
                } else {
                    campaignConversion.put("conversionRate", BigDecimal.ZERO);
                }
                
                conversionList.add(campaignConversion);
                
                if (campaign.getExpectedReach() != null) {
                    totalExpectedReach += campaign.getExpectedReach();
                }
                if (campaign.getActualReach() != null) {
                    totalActualReach += campaign.getActualReach();
                }
                if (campaign.getExpectedConversion() != null) {
                    totalExpectedConversion = totalExpectedConversion.add(campaign.getExpectedConversion());
                }
                if (campaign.getActualConversion() != null) {
                    totalActualConversion = totalActualConversion.add(campaign.getActualConversion());
                }
            }
            
            Map<String, Object> result = new HashMap<>();
            result.put("campaigns", conversionList);
            result.put("totalExpectedReach", totalExpectedReach);
            result.put("totalActualReach", totalActualReach);
            result.put("totalExpectedConversion", totalExpectedConversion);
            result.put("totalActualConversion", totalActualConversion);
            
            if (totalExpectedReach > 0) {
                result.put("averageReachRate", totalActualReach * 100.0 / totalExpectedReach);
            } else {
                result.put("averageReachRate", 0.0);
            }
            
            if (totalExpectedConversion.compareTo(BigDecimal.ZERO) > 0) {
                result.put("averageConversionRate", 
                    totalActualConversion.multiply(new BigDecimal("100"))
                        .divide(totalExpectedConversion, 2));
            } else {
                result.put("averageConversionRate", BigDecimal.ZERO);
            }
            
            result.put("dateRange", Map.of(
                "startDate", start.format(DateTimeFormatter.ISO_LOCAL_DATE),
                "endDate", end.format(DateTimeFormatter.ISO_LOCAL_DATE)
            ));
            
            return ResponseEntity.ok(ApiResponse.success(result));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取转化率分析失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取营销概览", description = "获取营销整体概览数据")
    @GetMapping("/overview")
    public ResponseEntity<ApiResponse<Object>> getMarketingOverview() {
        getCurrentAdmin();
        
        try {
            Map<String, Object> overview = crmMarketingService.getMarketingOverview();
            return ResponseEntity.ok(ApiResponse.success(overview));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取营销概览失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取活动趋势", description = "获取营销活动趋势数据")
    @GetMapping("/trend")
    public ResponseEntity<ApiResponse<Object>> getCampaignTrend(
            @Parameter(description = "开始日期", example = "2024-01-01") @RequestParam(required = false) @org.springframework.format.annotation.DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "结束日期", example = "2024-12-31") @RequestParam(required = false) @org.springframework.format.annotation.DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate,
            @Parameter(description = "统计维度", example = "month") @RequestParam(defaultValue = "month") String dimension) {
        getCurrentAdmin();
        
        try {
            LocalDate start = startDate != null ? startDate : LocalDate.now().minusMonths(6);
            LocalDate end = endDate != null ? endDate : LocalDate.now();
            
            List<CrmMarketingCampaign> campaigns = crmMarketingService.getAllCampaigns();
            List<CrmMarketingCampaign> filteredCampaigns = campaigns.stream()
                    .filter(c -> c.getCreatedAt() != null &&
                           (c.getCreatedAt().toLocalDate().isEqual(start) || c.getCreatedAt().toLocalDate().isAfter(start)) &&
                           (c.getCreatedAt().toLocalDate().isEqual(end) || c.getCreatedAt().toLocalDate().isBefore(end)))
                    .collect(Collectors.toList());
            
            Map<String, Map<String, Object>> trendMap = new LinkedHashMap<>();
            
            for (CrmMarketingCampaign campaign : filteredCampaigns) {
                String dateKey;
                if ("month".equals(dimension)) {
                    dateKey = campaign.getCreatedAt().format(DateTimeFormatter.ofPattern("yyyy-MM"));
                } else if ("week".equals(dimension)) {
                    dateKey = campaign.getCreatedAt().format(DateTimeFormatter.ofPattern("yyyy-w"));
                } else {
                    dateKey = campaign.getCreatedAt().format(DateTimeFormatter.ISO_LOCAL_DATE);
                }
                
                trendMap.putIfAbsent(dateKey, new HashMap<>());
                Map<String, Object> dateData = trendMap.get(dateKey);
                
                dateData.put("date", dateKey);
                dateData.put("count", ((Number) dateData.getOrDefault("count", 0)).intValue() + 1);
                
                if (campaign.getActualReach() != null) {
                    dateData.put("reach", ((Number) dateData.getOrDefault("reach", 0)).intValue() + campaign.getActualReach());
                }
                
                if (campaign.getActualCost() != null) {
                    dateData.put("cost", ((BigDecimal) dateData.getOrDefault("cost", BigDecimal.ZERO))
                            .add(campaign.getActualCost()));
                }
            }
            
            List<Map<String, Object>> trendList = new ArrayList<>(trendMap.values());
            
            Map<String, Object> result = new HashMap<>();
            result.put("trend", trendList);
            result.put("dimension", dimension);
            result.put("dateRange", Map.of(
                "startDate", start.format(DateTimeFormatter.ISO_LOCAL_DATE),
                "endDate", end.format(DateTimeFormatter.ISO_LOCAL_DATE)
            ));
            
            return ResponseEntity.ok(ApiResponse.success(result));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取活动趋势失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取优惠券统计", description = "获取优惠券统计数据")
    @GetMapping("/coupons")
    public ResponseEntity<ApiResponse<Object>> getCouponStatistics(
            @Parameter(description = "优惠券 ID", example = "1") @RequestParam(required = false) Integer couponId) {
        getCurrentAdmin();
        
        try {
            if (couponId != null) {
                Map<String, Object> statistics = crmMarketingService.getCouponStatistics(couponId);
                return ResponseEntity.ok(ApiResponse.success(statistics));
            } else {
                Map<String, Object> overview = crmMarketingService.getMarketingOverview();
                
                List<CrmCoupon> coupons = crmMarketingService.getAllCoupons();
                List<Map<String, Object>> couponStats = new ArrayList<>();
                
                for (CrmCoupon coupon : coupons) {
                    Map<String, Object> stat = new HashMap<>();
                    stat.put("couponId", coupon.getId());
                    stat.put("couponName", coupon.getCouponName());
                    stat.put("totalQuantity", coupon.getTotalQuantity());
                    stat.put("issuedQuantity", coupon.getIssuedQuantity());
                    stat.put("usedQuantity", coupon.getUsedQuantity());
                    
                    if (coupon.getTotalQuantity() != null && coupon.getTotalQuantity() > 0) {
                        stat.put("issuedRate", coupon.getIssuedQuantity() * 100.0 / coupon.getTotalQuantity());
                    } else {
                        stat.put("issuedRate", 0.0);
                    }
                    
                    if (coupon.getIssuedQuantity() != null && coupon.getIssuedQuantity() > 0) {
                        stat.put("usedRate", coupon.getUsedQuantity() * 100.0 / coupon.getIssuedQuantity());
                    } else {
                        stat.put("usedRate", 0.0);
                    }
                    
                    couponStats.add(stat);
                }
                
                overview.put("couponDetails", couponStats);
                return ResponseEntity.ok(ApiResponse.success(overview));
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取优惠券统计失败：" + e.getMessage()));
        }
    }
}
