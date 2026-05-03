package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.pms.*;
import com.petshop.entity.Merchant;
import com.petshop.exception.UnauthorizedException;
import com.petshop.mapper.MerchantMapper;
import com.petshop.service.pms.PmsAnalysisService;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.CompletableFuture;

@RestController
@RequestMapping("/api/merchant/pms/analysis")
public class PmsAnalysisController {
    @Autowired
    private PmsAnalysisService pmsAnalysisService;
    
    @Autowired
    private MerchantMapper merchantMapper;

    private Merchant getCurrentMerchant() {
        org.springframework.security.core.Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())) {
            throw new UnauthorizedException("未授权访问，请先登录");
        }
        String phone;
        if (authentication.getPrincipal() instanceof UserDetails) {
            phone = ((UserDetails) authentication.getPrincipal()).getUsername();
        } else {
            phone = authentication.getPrincipal().toString();
        }
        Merchant merchant = merchantMapper.selectOne(new LambdaQueryWrapper<com.petshop.entity.Merchant>().eq(com.petshop.entity.Merchant::getPhone, phone));
        if (merchant == null) {
            throw new UnauthorizedException("商家不存在");
        }
        return merchant;
    }

    /**
     * 获取概览数据
     * GET /api/merchant/pms/analysis/overview
     * 
     * 获取商家 PMS 系统的整体概览数据，包括服务数量、预约统计、营收、评分等关键指标
     * 
     * @param startDate 开始日期（可选，默认 30 天前）
     * @param endDate 结束日期（可选，默认今天）
     * @return 统一响应格式，包含概览数据
     */
    @GetMapping("/overview")
    public ResponseEntity<ApiResponse<PmsAnalysisOverviewDTO>> getOverview(
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        Merchant merchant = getCurrentMerchant();
        
        if (startDate == null) {
            startDate = LocalDate.now().minusDays(30);
        }
        if (endDate == null) {
            endDate = LocalDate.now();
        }
        
        try {
            PmsAnalysisOverviewDTO overview = pmsAnalysisService.getOverview(merchant.getId(), startDate, endDate);
            return ResponseEntity.ok(ApiResponse.success(overview));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取概览数据失败：" + e.getMessage()));
        }
    }

    /**
     * 获取服务量分析
     * GET /api/merchant/pms/analysis/service-volume
     * 
     * 分析服务量数据，支持按日/周/月统计，可按服务项目或技师分组
     * 
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @param groupBy 分组方式（service/technician）
     * @return 统一响应格式，包含服务量分析数据
     */
    @GetMapping("/service-volume")
    public ResponseEntity<ApiResponse<ServiceVolumeStatsDTO>> getServiceVolume(
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate,
            @RequestParam(required = false, defaultValue = "service") String groupBy) {
        Merchant merchant = getCurrentMerchant();
        
        if (startDate == null) {
            startDate = LocalDate.now().minusDays(30);
        }
        if (endDate == null) {
            endDate = LocalDate.now();
        }
        
        try {
            ServiceVolumeStatsDTO stats = pmsAnalysisService.getServiceVolumeStats(merchant.getId(), startDate, endDate, groupBy);
            return ResponseEntity.ok(ApiResponse.success(stats));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取服务量分析失败：" + e.getMessage()));
        }
    }

    /**
     * 获取营收分析
     * GET /api/merchant/pms/analysis/revenue
     * 
     * 分析营收数据，包括服务收入、商品收入、平均客单价等，支持按时间段、服务项目、技师分组
     * 
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 统一响应格式，包含营收分析数据
     */
    @GetMapping("/revenue")
    public ResponseEntity<ApiResponse<RevenueAnalysisDTO>> getRevenue(
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        Merchant merchant = getCurrentMerchant();
        
        if (startDate == null) {
            startDate = LocalDate.now().minusDays(30);
        }
        if (endDate == null) {
            endDate = LocalDate.now();
        }
        
        try {
            RevenueAnalysisDTO analysis = pmsAnalysisService.getRevenueAnalysis(merchant.getId(), startDate, endDate);
            return ResponseEntity.ok(ApiResponse.success(analysis));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取营收分析失败：" + e.getMessage()));
        }
    }

    /**
     * 获取满意度分析
     * GET /api/merchant/pms/analysis/satisfaction
     * 
     * 分析客户满意度数据，包括平均评分、评分分布、评价标签分布、各服务/技师评分等
     * 
     * @return 统一响应格式，包含满意度分析数据
     */
    @GetMapping("/satisfaction")
    public ResponseEntity<ApiResponse<SatisfactionAnalysisDTO>> getSatisfaction() {
        Merchant merchant = getCurrentMerchant();
        
        try {
            SatisfactionAnalysisDTO analysis = pmsAnalysisService.getSatisfactionAnalysis(merchant.getId());
            return ResponseEntity.ok(ApiResponse.success(analysis));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取满意度分析失败：" + e.getMessage()));
        }
    }

    /**
     * 获取技师绩效分析
     * GET /api/merchant/pms/analysis/performance
     * 
     * 分析技师绩效数据，包括服务量、收入贡献、客户评分、佣金结算等
     * 
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 统一响应格式，包含技师绩效分析数据
     */
    @GetMapping("/performance")
    public ResponseEntity<ApiResponse<TechnicianPerformanceDTO>> getPerformance(
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        Merchant merchant = getCurrentMerchant();
        
        if (startDate == null) {
            startDate = LocalDate.now().minusDays(30);
        }
        if (endDate == null) {
            endDate = LocalDate.now();
        }
        
        try {
            TechnicianPerformanceDTO performance = pmsAnalysisService.getTechnicianPerformance(merchant.getId(), startDate, endDate);
            return ResponseEntity.ok(ApiResponse.success(performance));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取技师绩效分析失败：" + e.getMessage()));
        }
    }

    /**
     * 获取项目热度分析
     * GET /api/merchant/pms/analysis/popularity
     * 
     * 分析各服务项目的热度，包括预约量、收入、复购率、热度评分和排名
     * 
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 统一响应格式，包含项目热度分析数据
     */
    @GetMapping("/popularity")
    public ResponseEntity<ApiResponse<PopularityAnalysisDTO>> getPopularity(
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        Merchant merchant = getCurrentMerchant();
        
        if (startDate == null) {
            startDate = LocalDate.now().minusDays(30);
        }
        if (endDate == null) {
            endDate = LocalDate.now();
        }
        
        try {
            PopularityAnalysisDTO analysis = pmsAnalysisService.getPopularityAnalysis(merchant.getId(), startDate, endDate);
            return ResponseEntity.ok(ApiResponse.success(analysis));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取项目热度分析失败：" + e.getMessage()));
        }
    }

    /**
     * 获取趋势分析
     * GET /api/merchant/pms/analysis/trends
     * 
     * 分析业务趋势，包括预约趋势、营收趋势、同比/环比分析，预测未来趋势
     * 
     * @param period 时间周期（day/week/month）
     * @return 统一响应格式，包含趋势分析数据
     */
    @GetMapping("/trends")
    public ResponseEntity<ApiResponse<TrendAnalysisDTO>> getTrends(
            @RequestParam(required = false, defaultValue = "day") String period) {
        Merchant merchant = getCurrentMerchant();
        
        try {
            TrendAnalysisDTO analysis = pmsAnalysisService.getTrendAnalysis(merchant.getId(), period);
            return ResponseEntity.ok(ApiResponse.success(analysis));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取趋势分析失败：" + e.getMessage()));
        }
    }

    /**
     * 导出分析报表
     * POST /api/merchant/pms/analysis/export
     * 
     * 导出 PMS 项目数据分析报表为 Excel 文件
     * 
     * @param exportParams 导出参数，包括日期范围、导出类型、包含的明细等
     * @return Excel 文件
     */
    @PostMapping("/export")
    public ResponseEntity<byte[]> exportAnalysis(
            @RequestBody AnalysisExportDTO exportParams) {
        Merchant merchant = getCurrentMerchant();
        
        if (exportParams.getStartDate() == null) {
            exportParams.setStartDate(LocalDate.now().minusDays(30));
        }
        if (exportParams.getEndDate() == null) {
            exportParams.setEndDate(LocalDate.now());
        }
        
        try {
            byte[] fileContent = pmsAnalysisService.exportAnalysisReport(merchant.getId(), exportParams);
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentDispositionFormData("attachment", 
                "pms-analysis-" + exportParams.getStartDate() + "-" + exportParams.getEndDate() + ".txt");
            
            return new ResponseEntity<>(fileContent, headers, HttpStatus.OK);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * 获取优化建议
     * GET /api/merchant/pms/analysis/suggestions
     * 
     * 基于数据自动生成经营优化建议
     * 
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 统一响应格式，包含优化建议列表
     */
    @GetMapping("/suggestions")
    public ResponseEntity<ApiResponse<OptimizationSuggestionDTO>> getSuggestions(
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        Merchant merchant = getCurrentMerchant();
        
        if (startDate == null) {
            startDate = LocalDate.now().minusDays(30);
        }
        if (endDate == null) {
            endDate = LocalDate.now();
        }
        
        try {
            CompletableFuture<OptimizationSuggestionDTO> future = 
                pmsAnalysisService.generateSuggestions(merchant.getId(), startDate, endDate);
            
            OptimizationSuggestionDTO suggestions = future.get();
            return ResponseEntity.ok(ApiResponse.success(suggestions));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取优化建议失败：" + e.getMessage()));
        }
    }

    /**
     * 获取综合分析数据
     * GET /api/merchant/pms/analysis/comprehensive
     * 
     * 一次性获取所有分析数据（概览、服务量、营收、满意度等）
     * 使用异步执行优化性能
     * 
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 统一响应格式，包含综合分析数据
     */
    @GetMapping("/comprehensive")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getComprehensiveAnalysis(
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        Merchant merchant = getCurrentMerchant();
        final Integer merchantId = merchant.getId();
        
        if (startDate == null) {
            startDate = LocalDate.now().minusDays(30);
        }
        if (endDate == null) {
            endDate = LocalDate.now();
        }
        final LocalDate finalStartDate = startDate;
        final LocalDate finalEndDate = endDate;
        
        try {
            CompletableFuture<PmsAnalysisOverviewDTO> overviewFuture =
                CompletableFuture.supplyAsync(() -> pmsAnalysisService.getOverview(merchantId, finalStartDate, finalEndDate));
            
            CompletableFuture<ServiceVolumeStatsDTO> volumeFuture =
                CompletableFuture.supplyAsync(() -> pmsAnalysisService.getServiceVolumeStats(merchantId, finalStartDate, finalEndDate, "service"));
            
            CompletableFuture<RevenueAnalysisDTO> revenueFuture =
                CompletableFuture.supplyAsync(() -> pmsAnalysisService.getRevenueAnalysis(merchantId, finalStartDate, finalEndDate));
            
            CompletableFuture<SatisfactionAnalysisDTO> satisfactionFuture =
                CompletableFuture.supplyAsync(() -> pmsAnalysisService.getSatisfactionAnalysis(merchantId));
            
            CompletableFuture<TechnicianPerformanceDTO> performanceFuture =
                CompletableFuture.supplyAsync(() -> pmsAnalysisService.getTechnicianPerformance(merchantId, finalStartDate, finalEndDate));
            
            CompletableFuture<PopularityAnalysisDTO> popularityFuture =
                CompletableFuture.supplyAsync(() -> pmsAnalysisService.getPopularityAnalysis(merchantId, finalStartDate, finalEndDate));
            
            CompletableFuture<TrendAnalysisDTO> trendsFuture = 
                CompletableFuture.supplyAsync(() -> pmsAnalysisService.getTrendAnalysis(merchantId, "month"));
            
            CompletableFuture<OptimizationSuggestionDTO> suggestionsFuture = 
                pmsAnalysisService.generateSuggestions(merchantId, finalStartDate, finalEndDate);
            
            CompletableFuture.allOf(overviewFuture, volumeFuture, revenueFuture, satisfactionFuture,
                performanceFuture, popularityFuture, trendsFuture, suggestionsFuture).join();
            
            Map<String, Object> comprehensiveData = new HashMap<>();
            comprehensiveData.put("overview", overviewFuture.get());
            comprehensiveData.put("serviceVolume", volumeFuture.get());
            comprehensiveData.put("revenue", revenueFuture.get());
            comprehensiveData.put("satisfaction", satisfactionFuture.get());
            comprehensiveData.put("performance", performanceFuture.get());
            comprehensiveData.put("popularity", popularityFuture.get());
            comprehensiveData.put("trends", trendsFuture.get());
            comprehensiveData.put("suggestions", suggestionsFuture.get());
            
            return ResponseEntity.ok(ApiResponse.success(comprehensiveData));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取综合分析数据失败：" + e.getMessage()));
        }
    }
}
