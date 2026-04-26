package com.petshop.controller.admin.crm;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.Admin;
import com.petshop.entity.crm.CrmReputationReview;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.UnauthorizedException;
import com.petshop.service.crm.CrmReputationReviewService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.annotation.Resource;
import lombok.extern.slf4j.Slf4j;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/admin/crm/reputation")
@Tag(name = "平台端 - 评价管理", description = "平台管理员对评价进行审核、激励等管理操作")
@SecurityRequirement(name = "sessionAuth")
public class CrmReputationReviewController {

    @Resource
    private CrmReputationReviewService crmReputationReviewService;

    private Admin getCurrentAdmin() {
        org.springframework.security.core.Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())) {
            throw new UnauthorizedException("未授权访问，请先登录");
        }
        String username = authentication.getName();
        Admin admin = new Admin();
        admin.setUsername(username);
        return admin;
    }

    @Operation(summary = "获取评价列表", description = "获取评价列表，支持分页、搜索和筛选")
    @GetMapping("/reviews")
    public ResponseEntity<ApiResponse<Page<CrmReputationReview>>> getReviewList(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "商家 ID") @RequestParam(required = false) Integer merchantId,
            @Parameter(description = "用户 ID") @RequestParam(required = false) Integer userId,
            @Parameter(description = "审核状态：pending/approved/rejected") @RequestParam(required = false) String verifyStatus,
            @Parameter(description = "最小评分") @RequestParam(required = false) Integer minRating,
            @Parameter(description = "最大评分") @RequestParam(required = false) Integer maxRating,
            @Parameter(description = "开始时间") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime startDate,
            @Parameter(description = "结束时间") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime endDate,
            @Parameter(description = "搜索关键字") @RequestParam(required = false) String keyword) {
        try {
            Page<CrmReputationReview> reviewPage = crmReputationReviewService.getReviewPage(
                    page, size, merchantId, userId, verifyStatus, minRating, maxRating, startDate, endDate, keyword);
            return ResponseEntity.ok(ApiResponse.success(reviewPage));
        } catch (Exception e) {
            log.error("获取评价列表失败", e);
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error(500, "获取评价列表失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取评价详情", description = "根据 ID 获取评价详情")
    @GetMapping("/reviews/{reviewId}")
    public ResponseEntity<ApiResponse<CrmReputationReview>> getReviewDetail(
            @Parameter(description = "评价 ID", required = true) @PathVariable Integer reviewId) {
        try {
            CrmReputationReview review = crmReputationReviewService.getReviewById(reviewId);
            return ResponseEntity.ok(ApiResponse.success(review));
        } catch (Exception e) {
            log.error("获取评价详情失败", e);
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error(500, "获取评价详情失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "审核评价", description = "对评价进行审核，可设置为通过或拒绝")
    @PutMapping("/reviews/{reviewId}/verify")
    public ResponseEntity<ApiResponse<CrmReputationReview>> verifyReview(
            @Parameter(description = "评价 ID", required = true) @PathVariable Integer reviewId,
            @Parameter(description = "审核信息", required = true) @RequestBody Map<String, Object> request) {
        try {
            Admin admin = getCurrentAdmin();
            String verifyStatus = (String) request.get("verifyStatus");
            String verifyRemark = (String) request.get("verifyRemark");

            if (verifyStatus == null || !List.of("approved", "rejected").contains(verifyStatus)) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "审核状态必须为 approved 或 rejected"));
            }

            CrmReputationReview review = crmReputationReviewService.verifyReview(reviewId, verifyStatus, verifyRemark, null);
            return ResponseEntity.ok(ApiResponse.success("审核成功", review));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            log.error("审核评价失败", e);
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error(500, "审核评价失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "设置好评激励", description = "对通过审核的好评设置激励")
    @PutMapping("/reviews/{reviewId}/incentivize")
    public ResponseEntity<ApiResponse<CrmReputationReview>> incentivizeReview(
            @Parameter(description = "评价 ID", required = true) @PathVariable Integer reviewId,
            @Parameter(description = "激励信息", required = true) @RequestBody Map<String, Object> request) {
        try {
            Integer incentiveId = (Integer) request.get("incentiveId");
            java.math.BigDecimal incentiveAmount = new java.math.BigDecimal(request.get("incentiveAmount").toString());

            if (incentiveAmount == null || incentiveAmount.compareTo(java.math.BigDecimal.ZERO) <= 0) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "激励金额必须大于 0"));
            }

            CrmReputationReview review = crmReputationReviewService.incentivizeReview(reviewId, incentiveId, incentiveAmount);
            return ResponseEntity.ok(ApiResponse.success("设置激励成功", review));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            log.error("设置好评激励失败", e);
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error(500, "设置好评激励失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "删除评价", description = "删除指定的评价（逻辑删除）")
    @DeleteMapping("/reviews/{reviewId}")
    public ResponseEntity<ApiResponse<Boolean>> deleteReview(
            @Parameter(description = "评价 ID", required = true) @PathVariable Integer reviewId) {
        try {
            crmReputationReviewService.deleteReview(reviewId);
            return ResponseEntity.ok(ApiResponse.success("删除评价成功", true));
        } catch (Exception e) {
            log.error("删除评价失败", e);
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error(500, "删除评价失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "批量删除评价", description = "批量删除指定的评价")
    @DeleteMapping("/reviews/batch")
    public ResponseEntity<ApiResponse<Boolean>> batchDeleteReviews(
            @Parameter(description = "评价 ID 列表", required = true) @RequestBody List<Integer> ids) {
        try {
            crmReputationReviewService.batchDeleteReviews(ids);
            return ResponseEntity.ok(ApiResponse.success("批量删除评价成功", true));
        } catch (Exception e) {
            log.error("批量删除评价失败", e);
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error(500, "批量删除评价失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取评价统计", description = "获取评价统计数据")
    @GetMapping("/statistics")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getReviewStatistics() {
        try {
            Map<String, Object> stats = crmReputationReviewService.getReviewStatistics();
            return ResponseEntity.ok(ApiResponse.success(stats));
        } catch (Exception e) {
            log.error("获取评价统计失败", e);
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error(500, "获取评价统计失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取评分分布", description = "获取评价评分分布数据")
    @GetMapping("/rating-distribution")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getRatingDistribution() {
        try {
            List<Map<String, Object>> distribution = crmReputationReviewService.getRatingDistribution();
            return ResponseEntity.ok(ApiResponse.success(distribution));
        } catch (Exception e) {
            log.error("获取评分分布失败", e);
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error(500, "获取评分分布失败：" + e.getMessage()));
        }
    }
}
