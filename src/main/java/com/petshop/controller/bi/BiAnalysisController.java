package com.petshop.controller.bi;

import com.petshop.dto.ApiResponse;
import com.petshop.service.bi.BiMarketingAnalysisService;
import com.petshop.service.bi.BiMultiDimensionAnalysisService;
import com.petshop.service.bi.BiProductAnalysisService;
import com.petshop.service.bi.BiShopAnalysisService;
import com.petshop.service.bi.BiUserAnalysisService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@Tag(name = "BI 分析管理", description = "商业智能分析相关接口")
@RestController
@RequestMapping("/api/admin/bi/analysis")
@PreAuthorize("hasRole('ADMIN')")
public class BiAnalysisController {
    
    private final BiUserAnalysisService biUserAnalysisService;
    private final BiShopAnalysisService biShopAnalysisService;
    private final BiProductAnalysisService biProductAnalysisService;
    private final BiMarketingAnalysisService biMarketingAnalysisService;
    private final BiMultiDimensionAnalysisService biMultiDimensionAnalysisService;
    
    public BiAnalysisController(BiUserAnalysisService biUserAnalysisService,
                                BiShopAnalysisService biShopAnalysisService,
                                BiProductAnalysisService biProductAnalysisService,
                                BiMarketingAnalysisService biMarketingAnalysisService,
                                BiMultiDimensionAnalysisService biMultiDimensionAnalysisService) {
        this.biUserAnalysisService = biUserAnalysisService;
        this.biShopAnalysisService = biShopAnalysisService;
        this.biProductAnalysisService = biProductAnalysisService;
        this.biMarketingAnalysisService = biMarketingAnalysisService;
        this.biMultiDimensionAnalysisService = biMultiDimensionAnalysisService;
    }
    
    @Operation(summary = "用户行为分析", description = "分析用户行为数据，包括登录统计、活跃度等")
    @GetMapping("/users")
    public ApiResponse<Map<String, Object>> getUserBehaviorAnalysis(
            @Parameter(description = "开始日期", example = "2024-01-01")
            @RequestParam String startDate,
            @Parameter(description = "结束日期", example = "2024-12-31")
            @RequestParam String endDate,
            @Parameter(description = "分析维度", example = "daily")
            @RequestParam(defaultValue = "daily") String dimension) {
        Map<String, Object> result = biUserAnalysisService.getUserBehaviorAnalysis(startDate, endDate, dimension);
        return ApiResponse.success(result);
    }
    
    @Operation(summary = "用户路径分析", description = "分析用户在平台上的行为路径")
    @GetMapping("/users/path/{userId}")
    public ApiResponse<Map<String, Object>> getUserPathAnalysis(
            @Parameter(description = "用户 ID", example = "1")
            @PathVariable Long userId) {
        Map<String, Object> result = biUserAnalysisService.getUserPathAnalysis(userId);
        return ApiResponse.success(result);
    }
    
    @Operation(summary = "用户留存分析", description = "分析用户留存率，包括日留存、周留存、月留存")
    @GetMapping("/users/retention")
    public ApiResponse<Map<String, Object>> getUserRetentionAnalysis(
            @Parameter(description = "开始日期", example = "2024-01-01")
            @RequestParam String startDate,
            @Parameter(description = "结束日期", example = "2024-12-31")
            @RequestParam String endDate) {
        Map<String, Object> result = biUserAnalysisService.getUserRetentionAnalysis(startDate, endDate);
        return ApiResponse.success(result);
    }
    
    @Operation(summary = "用户转化漏斗分析", description = "分析用户转化漏斗，从访问到下单的转化率")
    @GetMapping("/users/conversion-funnel")
    public ApiResponse<Map<String, Object>> getUserConversionFunnel(
            @Parameter(description = "开始日期", example = "2024-01-01")
            @RequestParam String startDate,
            @Parameter(description = "结束日期", example = "2024-12-31")
            @RequestParam String endDate) {
        Map<String, Object> result = biUserAnalysisService.getUserConversionFunnel(startDate, endDate);
        return ApiResponse.success(result);
    }
    
    @Operation(summary = "用户画像分析", description = "分析单个用户的画像信息")
    @GetMapping("/users/profile/{userId}")
    public ApiResponse<Map<String, Object>> getUserProfile(
            @Parameter(description = "用户 ID", example = "1")
            @PathVariable Long userId) {
        Map<String, Object> result = biUserAnalysisService.getUserProfile(userId);
        return ApiResponse.success(result);
    }
    
    @Operation(summary = "商家活跃度分析", description = "分析商家活跃度和运营情况")
    @GetMapping("/shops/activity")
    public ApiResponse<Map<String, Object>> getShopActivityAnalysis(
            @Parameter(description = "开始日期", example = "2024-01-01")
            @RequestParam String startDate,
            @Parameter(description = "结束日期", example = "2024-12-31")
            @RequestParam String endDate) {
        Map<String, Object> result = biShopAnalysisService.getShopActivityAnalysis(startDate, endDate);
        return ApiResponse.success(result);
    }
    
    @Operation(summary = "商家销售排行", description = "获取商家销售排行榜")
    @GetMapping("/shops/ranking")
    public ApiResponse<Map<String, Object>> getSalesRanking(
            @Parameter(description = "开始日期", example = "2024-01-01")
            @RequestParam String startDate,
            @Parameter(description = "结束日期", example = "2024-12-31")
            @RequestParam String endDate,
            @Parameter(description = "返回数量限制", example = "10")
            @RequestParam(defaultValue = "10") Integer limit) {
        Map<String, Object> result = biShopAnalysisService.getSalesRanking(startDate, endDate, limit);
        return ApiResponse.success(result);
    }
    
    @Operation(summary = "商家服务质量分析", description = "分析商家的服务质量，包括评分、评价分布等")
    @GetMapping("/shops/quality/{merchantId}")
    public ApiResponse<Map<String, Object>> getServiceQualityAnalysis(
            @Parameter(description = "商家 ID", example = "1")
            @PathVariable Long merchantId) {
        Map<String, Object> result = biShopAnalysisService.getServiceQualityAnalysis(merchantId);
        return ApiResponse.success(result);
    }
    
    @Operation(summary = "商家健康度评分", description = "评估商家的整体健康度")
    @GetMapping("/shops/health/{merchantId}")
    public ApiResponse<Map<String, Object>> getShopHealthScore(
            @Parameter(description = "商家 ID", example = "1")
            @PathVariable Long merchantId) {
        Map<String, Object> result = biShopAnalysisService.getShopHealthScore(merchantId);
        return ApiResponse.success(result);
    }
    
    @Operation(summary = "商家对比分析", description = "对比多个商家的经营数据")
    @GetMapping("/shops/compare")
    public ApiResponse<Map<String, Object>> compareShops(
            @Parameter(description = "商家 ID 列表", example = "1,2,3")
            @RequestParam List<Long> merchantIds,
            @Parameter(description = "对比指标", example = "sales")
            @RequestParam String metric) {
        Map<String, Object> result = biShopAnalysisService.compareShops(merchantIds, metric);
        return ApiResponse.success(result);
    }
    
    @Operation(summary = "产品销售趋势分析", description = "分析产品的销售趋势")
    @GetMapping("/products/sales-trend/{productId}")
    public ApiResponse<Map<String, Object>> getSalesTrendAnalysis(
            @Parameter(description = "产品 ID", example = "1")
            @PathVariable Long productId,
            @Parameter(description = "开始日期", example = "2024-01-01")
            @RequestParam String startDate,
            @Parameter(description = "结束日期", example = "2024-12-31")
            @RequestParam String endDate,
            @Parameter(description = "时间维度", example = "day")
            @RequestParam(defaultValue = "day") String period) {
        Map<String, Object> result = biProductAnalysisService.getSalesTrendAnalysis(productId, startDate, endDate, period);
        return ApiResponse.success(result);
    }
    
    @Operation(summary = "库存周转分析", description = "分析库存周转率和周转天数")
    @GetMapping("/products/inventory-turnover")
    public ApiResponse<Map<String, Object>> getInventoryTurnoverAnalysis(
            @Parameter(description = "开始日期", example = "2024-01-01")
            @RequestParam String startDate,
            @Parameter(description = "结束日期", example = "2024-12-31")
            @RequestParam String endDate) {
        Map<String, Object> result = biProductAnalysisService.getInventoryTurnoverAnalysis(startDate, endDate);
        return ApiResponse.success(result);
    }
    
    @Operation(summary = "产品利润分析", description = "分析产品的利润情况")
    @GetMapping("/products/profit/{productId}")
    public ApiResponse<Map<String, Object>> getProfitAnalysis(
            @Parameter(description = "产品 ID", example = "1")
            @PathVariable Long productId,
            @Parameter(description = "开始日期", example = "2024-01-01")
            @RequestParam String startDate,
            @Parameter(description = "结束日期", example = "2024-12-31")
            @RequestParam String endDate) {
        Map<String, Object> result = biProductAnalysisService.getProfitAnalysis(productId, startDate, endDate);
        return ApiResponse.success(result);
    }
    
    @Operation(summary = "ABC 分类分析", description = "对产品进行 ABC 分类分析")
    @GetMapping("/products/abc-classification")
    public ApiResponse<Map<String, Object>> getAbcClassification(
            @Parameter(description = "分类", example = "all")
            @RequestParam(defaultValue = "all") String category) {
        Map<String, Object> result = biProductAnalysisService.getAbcClassification(category);
        return ApiResponse.success(result);
    }
    
    @Operation(summary = "热销商品分析", description = "获取热销商品排行榜")
    @GetMapping("/products/hot-selling")
    public ApiResponse<Map<String, Object>> getHotSellingProducts(
            @Parameter(description = "返回数量限制", example = "10")
            @RequestParam(defaultValue = "10") Integer limit) {
        Map<String, Object> result = biProductAnalysisService.getHotSellingProducts(limit);
        return ApiResponse.success(result);
    }
    
    @Operation(summary = "滞销商品分析", description = "获取滞销商品列表")
    @GetMapping("/products/slow-moving")
    public ApiResponse<Map<String, Object>> getSlowMovingProducts(
            @Parameter(description = "返回数量限制", example = "10")
            @RequestParam(defaultValue = "10") Integer limit) {
        Map<String, Object> result = biProductAnalysisService.getSlowMovingProducts(limit);
        return ApiResponse.success(result);
    }
    
    @Operation(summary = "营销活动参与度分析", description = "分析营销活动的用户参与情况")
    @GetMapping("/marketing/campaign/{campaignId}")
    public ApiResponse<Map<String, Object>> getCampaignParticipation(
            @Parameter(description = "活动 ID", example = "1")
            @PathVariable Long campaignId,
            @Parameter(description = "开始日期", example = "2024-01-01")
            @RequestParam String startDate,
            @Parameter(description = "结束日期", example = "2024-12-31")
            @RequestParam String endDate) {
        Map<String, Object> result = biMarketingAnalysisService.getCampaignParticipation(campaignId, startDate, endDate);
        return ApiResponse.success(result);
    }
    
    @Operation(summary = "营销活动转化率分析", description = "分析营销活动的转化率")
    @GetMapping("/marketing/conversion/{campaignId}")
    public ApiResponse<Map<String, Object>> getConversionRateAnalysis(
            @Parameter(description = "活动 ID", example = "1")
            @PathVariable Long campaignId,
            @Parameter(description = "开始日期", example = "2024-01-01")
            @RequestParam String startDate,
            @Parameter(description = "结束日期", example = "2024-12-31")
            @RequestParam String endDate) {
        Map<String, Object> result = biMarketingAnalysisService.getConversionRateAnalysis(campaignId, startDate, endDate);
        return ApiResponse.success(result);
    }
    
    @Operation(summary = "营销活动 ROI 分析", description = "分析营销活动的投资回报率")
    @GetMapping("/marketing/roi/{campaignId}")
    public ApiResponse<Map<String, Object>> getRoiAnalysis(
            @Parameter(description = "活动 ID", example = "1")
            @PathVariable Long campaignId,
            @Parameter(description = "开始日期", example = "2024-01-01")
            @RequestParam String startDate,
            @Parameter(description = "结束日期", example = "2024-12-31")
            @RequestParam String endDate) {
        Map<String, Object> result = biMarketingAnalysisService.getRoiAnalysis(campaignId, startDate, endDate);
        return ApiResponse.success(result);
    }
    
    @Operation(summary = "营销活动对比分析", description = "对比多个营销活动的效果")
    @GetMapping("/marketing/campaigns/compare")
    public ApiResponse<Map<String, Object>> compareCampaigns(
            @Parameter(description = "活动 ID 列表", example = "1,2,3")
            @RequestParam List<Long> campaignIds) {
        Map<String, Object> result = biMarketingAnalysisService.compareCampaigns(campaignIds);
        return ApiResponse.success(result);
    }
    
    @Operation(summary = "渠道效果分析", description = "分析不同营销渠道的效果")
    @GetMapping("/marketing/channel/{channel}")
    public ApiResponse<Map<String, Object>> getChannelEffectivenessAnalysis(
            @Parameter(description = "渠道名称", example = "wechat")
            @PathVariable String channel) {
        Map<String, Object> result = biMarketingAnalysisService.getChannelEffectivenessAnalysis(channel);
        return ApiResponse.success(result);
    }
    
    @Operation(summary = "多维度分析 - 时间维度", description = "按时间维度进行多维度分析")
    @GetMapping("/multi-dimension/time")
    public ApiResponse<Map<String, Object>> analyzeByTimeDimension(
            @Parameter(description = "时间维度", example = "day")
            @RequestParam(defaultValue = "day") String dimension,
            @Parameter(description = "开始日期", example = "2024-01-01")
            @RequestParam String startDate,
            @Parameter(description = "结束日期", example = "2024-12-31")
            @RequestParam String endDate,
            @Parameter(description = "分析指标列表", example = "sales,orders,users")
            @RequestParam List<String> metrics) {
        Map<String, Object> result = biMultiDimensionAnalysisService.analyzeByTimeDimension(dimension, startDate, endDate, metrics);
        return ApiResponse.success(result);
    }
    
    @Operation(summary = "多维度分析 - 地区维度", description = "按地区维度进行多维度分析")
    @GetMapping("/multi-dimension/region")
    public ApiResponse<Map<String, Object>> analyzeByRegionDimension(
            @Parameter(description = "地区级别", example = "province")
            @RequestParam(defaultValue = "province") String regionLevel,
            @Parameter(description = "分析指标列表", example = "sales,orders,users")
            @RequestParam List<String> metrics) {
        Map<String, Object> result = biMultiDimensionAnalysisService.analyzeByRegionDimension(regionLevel, metrics);
        return ApiResponse.success(result);
    }
    
    @Operation(summary = "多维度分析 - 分类维度", description = "按分类维度进行多维度分析")
    @GetMapping("/multi-dimension/category")
    public ApiResponse<Map<String, Object>> analyzeByCategoryDimension(
            @Parameter(description = "分类类型", example = "product")
            @RequestParam(defaultValue = "product") String categoryType,
            @Parameter(description = "分析指标列表", example = "sales,orders,users")
            @RequestParam List<String> metrics) {
        Map<String, Object> result = biMultiDimensionAnalysisService.analyzeByCategoryDimension(categoryType, metrics);
        return ApiResponse.success(result);
    }
    
    @Operation(summary = "多维度分析 - 用户维度", description = "按用户维度进行多维度分析")
    @GetMapping("/multi-dimension/user")
    public ApiResponse<Map<String, Object>> analyzeByUserDimension(
            @Parameter(description = "用户类型", example = "all")
            @RequestParam(defaultValue = "all") String userType,
            @Parameter(description = "分析指标列表", example = "sales,orders,users")
            @RequestParam List<String> metrics) {
        Map<String, Object> result = biMultiDimensionAnalysisService.analyzeByUserDimension(userType, metrics);
        return ApiResponse.success(result);
    }
    
    @Operation(summary = "自定义多维度分析", description = "自定义维度和指标进行分析")
    @GetMapping("/multi-dimension/custom")
    public ApiResponse<Map<String, Object>> customDimensionAnalysis(
            @Parameter(description = "分析维度列表", example = "time,region,category")
            @RequestParam List<String> dimensions,
            @Parameter(description = "分析指标列表", example = "sales,orders,users")
            @RequestParam List<String> metrics,
            @Parameter(description = "过滤条件")
            @RequestParam Map<String, Object> filters) {
        Map<String, Object> result = biMultiDimensionAnalysisService.customDimensionAnalysis(dimensions, metrics, filters);
        return ApiResponse.success(result);
    }
    
    @Operation(summary = "数据下钻分析", description = "对指定维度进行数据下钻分析")
    @PostMapping("/multi-dimension/drill-down")
    public ApiResponse<Map<String, Object>> drillDown(
            @Parameter(description = "下钻维度", example = "category")
            @RequestParam String dimension,
            @Parameter(description = "下钻值", example = "electronics")
            @RequestParam String value,
            @Parameter(description = "分析指标列表", example = "sales,orders,users")
            @RequestParam List<String> metrics) {
        Map<String, Object> result = biMultiDimensionAnalysisService.drillDown(dimension, value, metrics);
        return ApiResponse.success(result);
    }
}
