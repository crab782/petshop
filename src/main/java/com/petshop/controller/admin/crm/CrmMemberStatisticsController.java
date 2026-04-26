package com.petshop.controller.admin.crm;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.Admin;
import com.petshop.entity.crm.CrmMemberStatistics;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.service.crm.CrmMemberStatisticsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Tag(name = "平台端 - 会员统计管理", description = "平台管理员使用的会员统计管理 API")
@RestController
@RequestMapping("/api/admin/crm/members")
@Validated
public class CrmMemberStatisticsController {

    @Autowired
    private CrmMemberStatisticsService crmMemberStatisticsService;

    private Admin getCurrentAdmin() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())) {
            throw new RuntimeException("未授权访问，请先登录");
        }
        String username;
        if (authentication.getPrincipal() instanceof org.springframework.security.core.userdetails.UserDetails) {
            username = ((org.springframework.security.core.userdetails.UserDetails) authentication.getPrincipal()).getUsername();
        } else {
            username = authentication.getPrincipal().toString();
        }
        Admin admin = new Admin();
        admin.setUsername(username);
        return admin;
    }

    @Operation(summary = "获取会员概览", description = "获取会员的整体概览统计信息")
    @GetMapping("/statistics/overview")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getOverview() {
        getCurrentAdmin();
        try {
            Map<String, Object> overview = crmMemberStatisticsService.getOverview();
            return ResponseEntity.ok(ApiResponse.success(overview));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取概览信息失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取续费分析", description = "获取会员续费相关的分析数据")
    @GetMapping("/statistics/renewal")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getRenewalAnalysis() {
        getCurrentAdmin();
        try {
            Map<String, Object> renewalAnalysis = crmMemberStatisticsService.getRenewalAnalysis();
            return ResponseEntity.ok(ApiResponse.success(renewalAnalysis));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取续费分析失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取等级分布", description = "获取会员等级的分布情况")
    @GetMapping("/statistics/distribution")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getLevelDistribution() {
        getCurrentAdmin();
        try {
            Map<String, Object> distribution = crmMemberStatisticsService.getLevelDistribution();
            return ResponseEntity.ok(ApiResponse.success(distribution));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取等级分布失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取趋势分析", description = "获取会员统计数据的趋势分析")
    @GetMapping("/statistics/trend")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getTrendAnalysis(
            @Parameter(description = "开始日期", example = "2024-01-01") 
                @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "结束日期", example = "2024-12-31") 
                @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        getCurrentAdmin();
        try {
            Map<String, Object> trendAnalysis = crmMemberStatisticsService.getTrendAnalysis(startDate, endDate);
            return ResponseEntity.ok(ApiResponse.success(trendAnalysis));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取趋势分析失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取统计数据列表", description = "分页获取会员统计数据列表")
    @GetMapping("/statistics")
    public ResponseEntity<ApiResponse<Page<CrmMemberStatistics>>> getStatistics(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") int page,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "开始日期", example = "2024-01-01") 
                @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "结束日期", example = "2024-12-31") 
                @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        getCurrentAdmin();
        try {
            Page<CrmMemberStatistics> statisticsPage = crmMemberStatisticsService.getStatisticsPage(
                    page, size, startDate, endDate);
            return ResponseEntity.ok(ApiResponse.success(statisticsPage));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取统计数据失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取指定日期的统计数据", description = "根据日期获取会员统计数据")
    @GetMapping("/statistics/{date}")
    public ResponseEntity<ApiResponse<CrmMemberStatistics>> getStatisticsByDate(
            @Parameter(description = "统计日期", example = "2024-01-01") 
                @PathVariable @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate date) {
        getCurrentAdmin();
        try {
            CrmMemberStatistics statistics = crmMemberStatisticsService.getStatisticsByDate(date);
            if (statistics == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "该日期的统计数据不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success(statistics));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取统计数据失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "创建统计数据", description = "创建指定日期的会员统计数据")
    @PostMapping("/statistics")
    public ResponseEntity<ApiResponse<CrmMemberStatistics>> createStatistics(
            @Parameter(description = "统计数据信息") @Valid @RequestBody CrmMemberStatistics statistics) {
        getCurrentAdmin();
        try {
            CrmMemberStatistics createdStatistics = crmMemberStatisticsService.createStatistics(statistics);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("统计数据创建成功", createdStatistics));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "创建统计数据失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "更新统计数据", description = "更新会员统计数据")
    @PutMapping("/statistics/{id}")
    public ResponseEntity<ApiResponse<CrmMemberStatistics>> updateStatistics(
            @Parameter(description = "统计数据 ID", example = "1") @PathVariable Integer id,
            @Parameter(description = "统计数据信息") @Valid @RequestBody CrmMemberStatistics statistics) {
        getCurrentAdmin();
        try {
            CrmMemberStatistics updatedStatistics = crmMemberStatisticsService.updateStatistics(id, statistics);
            return ResponseEntity.ok(ApiResponse.success("统计数据更新成功", updatedStatistics));
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, e.getMessage()));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新统计数据失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "删除统计数据", description = "根据 ID 删除会员统计数据")
    @DeleteMapping("/statistics/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteStatistics(
            @Parameter(description = "统计数据 ID", example = "1") @PathVariable Integer id) {
        getCurrentAdmin();
        try {
            crmMemberStatisticsService.deleteStatistics(id);
            return ResponseEntity.ok(ApiResponse.success("统计数据删除成功", null));
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "删除统计数据失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "生成每日统计数据", description = "生成指定日期的会员统计数据")
    @PostMapping("/statistics/generate/{date}")
    public ResponseEntity<ApiResponse<CrmMemberStatistics>> generateDailyStatistics(
            @Parameter(description = "统计日期", example = "2024-01-01") 
                @PathVariable @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate date) {
        getCurrentAdmin();
        try {
            CrmMemberStatistics statistics = crmMemberStatisticsService.generateDailyStatistics(date);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("统计数据生成成功", statistics));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "生成统计数据失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "生成所有统计数据", description = "生成过去一年的所有会员统计数据")
    @PostMapping("/statistics/generate/all")
    public ResponseEntity<ApiResponse<Void>> generateAllStatistics() {
        getCurrentAdmin();
        try {
            crmMemberStatisticsService.generateAllStatistics();
            return ResponseEntity.ok(ApiResponse.success("所有统计数据生成成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "生成统计数据失败：" + e.getMessage()));
        }
    }
}
