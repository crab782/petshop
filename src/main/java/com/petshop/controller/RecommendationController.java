package com.petshop.controller;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.RecommendationRequest;
import com.petshop.dto.RecommendationResult;
import com.petshop.service.RecommendationService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/recommendations")
public class RecommendationController {

    @jakarta.annotation.Resource
    private RecommendationService recommendationService;

    @PostMapping("/prescription-food")
    public ResponseEntity<ApiResponse<List<RecommendationResult>>> recommendPrescriptionFood(
            @RequestBody RecommendationRequest request) {
        try {
            if (request.getPetId() == null) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "宠物ID不能为空"));
            }

            List<RecommendationResult> results = recommendationService.recommendPrescriptionFood(request);
            return ResponseEntity.ok(ApiResponse.success("处方粮推荐成功", results));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("处方粮推荐失败：" + e.getMessage()));
        }
    }

    @PostMapping("/collaborative")
    public ResponseEntity<ApiResponse<List<RecommendationResult>>> recommendByCollaborative(
            @RequestBody RecommendationRequest request) {
        try {
            if (request.getUserId() == null) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "用户ID不能为空"));
            }

            List<RecommendationResult> results = recommendationService.recommendByCollaborativeFiltering(request);
            return ResponseEntity.ok(ApiResponse.success("协同过滤推荐成功", results));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("协同过滤推荐失败：" + e.getMessage()));
        }
    }

    @PostMapping("/content")
    public ResponseEntity<ApiResponse<List<RecommendationResult>>> recommendByContent(
            @RequestBody RecommendationRequest request) {
        try {
            if (request.getPetId() == null) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "宠物ID不能为空"));
            }

            List<RecommendationResult> results = recommendationService.recommendByContent(request);
            return ResponseEntity.ok(ApiResponse.success("基于内容推荐成功", results));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("基于内容推荐失败：" + e.getMessage()));
        }
    }

    @PostMapping("/hybrid")
    public ResponseEntity<ApiResponse<List<RecommendationResult>>> getHybridRecommendations(
            @RequestBody RecommendationRequest request) {
        try {
            if (request.getUserId() == null && request.getPetId() == null) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "用户ID或宠物ID至少需要一个"));
            }

            List<RecommendationResult> results = recommendationService.getHybridRecommendations(request);
            return ResponseEntity.ok(ApiResponse.success("混合推荐成功", results));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("混合推荐失败：" + e.getMessage()));
        }
    }

    @PostMapping("/track")
    public ResponseEntity<ApiResponse<Boolean>> trackRecommendationEffect(
            @RequestParam Long logId,
            @RequestParam(required = false, defaultValue = "false") boolean clicked,
            @RequestParam(required = false, defaultValue = "false") boolean purchased,
            @RequestParam(required = false) Long orderId) {
        try {
            if (logId == null) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "推荐记录ID不能为空"));
            }

            boolean success = recommendationService.trackRecommendationEffect(logId, clicked, purchased, orderId);
            
            if (success) {
                return ResponseEntity.ok(ApiResponse.success("推荐效果追踪成功", true));
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "推荐记录不存在"));
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("推荐效果追踪失败：" + e.getMessage()));
        }
    }

    @GetMapping("/statistics/{userId}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getRecommendationStatistics(
            @PathVariable Long userId) {
        try {
            if (userId == null) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "用户ID不能为空"));
            }

            Map<String, Object> stats = recommendationService.getRecommendationStatistics(userId);
            return ResponseEntity.ok(ApiResponse.success(stats));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("获取推荐统计失败：" + e.getMessage()));
        }
    }

    @GetMapping("/algorithm-performance")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAlgorithmPerformance(
            @RequestParam(required = false) String algorithmType) {
        try {
            Map<String, Object> stats = recommendationService.getAlgorithmPerformanceStats(algorithmType);
            return ResponseEntity.ok(ApiResponse.success(stats));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("获取算法性能统计失败：" + e.getMessage()));
        }
    }
}
