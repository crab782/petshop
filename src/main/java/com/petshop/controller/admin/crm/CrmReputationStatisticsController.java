package com.petshop.controller.admin.crm;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.crm.ReputationOverviewDTO;
import com.petshop.entity.crm.CrmReputationStatistics;
import com.petshop.exception.BadRequestException;
import com.petshop.service.crm.CrmReputationStatisticsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.annotation.Resource;
import lombok.extern.slf4j.Slf4j;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/admin/crm/reputation/statistics")
@Tag(name = "平台端 - 口碑统计", description = "平台管理员查看口碑统计数据和趋势分析")
@SecurityRequirement(name = "sessionAuth")
public class CrmReputationStatisticsController {

    @Resource
    private CrmReputationStatisticsService crmReputationStatisticsService;

    @Operation(summary = "获取口碑概览", description = "获取口碑整体统计数据，包括总评价数、平均评分、好评率等")
    @GetMapping("/overview")
    public ResponseEntity<ApiResponse<ReputationOverviewDTO>> getOverview() {
        try {
            ReputationOverviewDTO overview = crmReputationStatisticsService.getOverview();
            return ResponseEntity.ok(ApiResponse.success(overview));
        } catch (Exception e) {
            log.error("获取口碑概览失败", e);
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error(500, "获取口碑概览失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取口碑趋势", description = "获取口碑趋势数据，支持按日/周/月维度展示")
    @GetMapping("/trends")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getTrends(
            @Parameter(description = "开始日期", example = "2024-01-01") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "结束日期", example = "2024-12-31") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate,
            @Parameter(description = "统计维度：day/week/month", example = "day") @RequestParam(defaultValue = "day") String dimension) {
        try {
            if (!List.of("day", "week", "month").contains(dimension)) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "无效的统计维度，只能是 day、week 或 month"));
            }

            List<Map<String, Object>> trends = crmReputationStatisticsService.getTrends(startDate, endDate, dimension);
            return ResponseEntity.ok(ApiResponse.success(trends));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            log.error("获取口碑趋势失败", e);
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error(500, "获取口碑趋势失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取评价分布", description = "获取评价分布数据，包括评分分布、商家排名等")
    @GetMapping("/distribution")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDistribution() {
        try {
            Map<String, Object> distribution = crmReputationStatisticsService.getDistribution();
            return ResponseEntity.ok(ApiResponse.success(distribution));
        } catch (Exception e) {
            log.error("获取评价分布失败", e);
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error(500, "获取评价分布失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取优化建议", description = "获取基于数据分析的口碑优化建议")
    @GetMapping("/suggestions")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getSuggestions() {
        try {
            List<Map<String, Object>> suggestions = crmReputationStatisticsService.getSuggestions();
            return ResponseEntity.ok(ApiResponse.success(suggestions));
        } catch (Exception e) {
            log.error("获取优化建议失败", e);
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error(500, "获取优化建议失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取统计列表", description = "获取口碑统计列表，支持分页和筛选")
    @GetMapping("/list")
    public ResponseEntity<ApiResponse<com.baomidou.mybatisplus.extension.plugins.pagination.Page<CrmReputationStatistics>>> getStatisticsList(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "商家 ID") @RequestParam(required = false) Integer merchantId,
            @Parameter(description = "开始日期", example = "2024-01-01") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "结束日期", example = "2024-12-31") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        try {
            com.baomidou.mybatisplus.extension.plugins.pagination.Page<CrmReputationStatistics> statisticsPage = 
                crmReputationStatisticsService.getStatisticsPage(page, size, merchantId, startDate, endDate);
            return ResponseEntity.ok(ApiResponse.success(statisticsPage));
        } catch (Exception e) {
            log.error("获取统计列表失败", e);
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error(500, "获取统计列表失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取统计详情", description = "根据 ID 获取口碑统计详情")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<CrmReputationStatistics>> getStatisticsDetail(
            @Parameter(description = "统计 ID", required = true) @PathVariable Integer id) {
        try {
            CrmReputationStatistics statistics = crmReputationStatisticsService.getStatisticsById(id);
            return ResponseEntity.ok(ApiResponse.success(statistics));
        } catch (Exception e) {
            log.error("获取统计详情失败", e);
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error(500, "获取统计详情失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取商家排名", description = "获取口碑最佳的商家排名")
    @GetMapping("/merchant-ranking")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getMerchantRanking(
            @Parameter(description = "返回数量", example = "10") @RequestParam(defaultValue = "10") Integer limit) {
        try {
            List<Map<String, Object>> ranking = crmReputationStatisticsService.getMerchantRanking(limit);
            return ResponseEntity.ok(ApiResponse.success(ranking));
        } catch (Exception e) {
            log.error("获取商家排名失败", e);
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error(500, "获取商家排名失败：" + e.getMessage()));
        }
    }
}
