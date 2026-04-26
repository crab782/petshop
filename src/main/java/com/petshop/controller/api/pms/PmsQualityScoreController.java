package com.petshop.controller.api.pms;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.pms.QualityRankingDTO;
import com.petshop.dto.pms.QualityScoreDTO;
import com.petshop.dto.pms.QualityTrendDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 质量评分控制器
 * 用于管理服务质量和评分数据
 */
@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/admin/pms/quality/scores")
@Tag(name = "质量评分管理", description = "质量评分管理相关接口")
public class PmsQualityScoreController {

    @GetMapping
    @PreAuthorize("hasAuthority('admin:pms:quality:score:list')")
    @Operation(summary = "获取评分列表", description = "获取服务质量评分列表")
    public ApiResponse<List<QualityScoreDTO>> getQualityScoreList(
            @RequestParam(required = false) Long merchantId,
            @RequestParam(required = false) String dateRange,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size
    ) {
        log.info("获取质量评分列表，merchantId: {}, dateRange: {}, page: {}, size: {}", merchantId, dateRange, page, size);
        try {
            List<QualityScoreDTO> scoreList = List.of();
            return ApiResponse.success(scoreList);
        } catch (Exception e) {
            log.error("获取质量评分列表失败", e);
            return ApiResponse.error("获取评分列表失败：" + e.getMessage());
        }
    }

    @GetMapping("/trend")
    @PreAuthorize("hasAuthority('admin:pms:quality:score:trend')")
    @Operation(summary = "获取评分趋势", description = "获取服务质量评分趋势数据")
    public ApiResponse<QualityTrendDTO> getQualityScoreTrend(
            @RequestParam(required = false) Long merchantId,
            @Parameter(description = "时间范围：7d/30d/90d") @RequestParam(defaultValue = "30d") String dateRange
    ) {
        log.info("获取质量评分趋势，merchantId: {}, dateRange: {}", merchantId, dateRange);
        try {
            QualityTrendDTO trendData = new QualityTrendDTO();
            return ApiResponse.success(trendData);
        } catch (Exception e) {
            log.error("获取质量评分趋势失败", e);
            return ApiResponse.error("获取评分趋势失败：" + e.getMessage());
        }
    }

    @GetMapping("/ranking")
    @PreAuthorize("hasAuthority('admin:pms:quality:score:ranking')")
    @Operation(summary = "获取评分排名", description = "获取服务质量评分排名")
    public ApiResponse<List<QualityRankingDTO>> getQualityScoreRanking(
            @RequestParam(required = false) String dateRange,
            @RequestParam(required = false) String serviceType,
            @RequestParam(defaultValue = "10") Integer limit
    ) {
        log.info("获取质量评分排名，dateRange: {}, serviceType: {}, limit: {}", dateRange, serviceType, limit);
        try {
            List<QualityRankingDTO> rankingList = List.of();
            return ApiResponse.success(rankingList);
        } catch (Exception e) {
            log.error("获取质量评分排名失败", e);
            return ApiResponse.error("获取评分排名失败：" + e.getMessage());
        }
    }
}
