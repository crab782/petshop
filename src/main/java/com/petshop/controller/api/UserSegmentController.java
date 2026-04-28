package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.UserSegmentResult;
import com.petshop.dto.UserSegmentRule;
import com.petshop.entity.UserSegment;
import com.petshop.service.UserSegmentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Tag(name = "用户分群管理", description = "用户分群引擎相关接口，包括高价值用户识别和流失风险预警")
@RestController
@RequestMapping("/api/v1/segments")
@Validated
public class UserSegmentController {

    @Autowired
    private UserSegmentService userSegmentService;

    @Operation(summary = "创建用户分群", description = "创建新的用户分群")
    @PostMapping
    public ResponseEntity<ApiResponse<UserSegment>> createSegment(
            @Parameter(description = "分群信息") @Valid @RequestBody UserSegment segment) {
        try {
            UserSegment createdSegment = userSegmentService.createSegment(segment);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("分群创建成功", createdSegment));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "创建分群失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取分群列表", description = "获取所有用户分群列表")
    @GetMapping
    public ResponseEntity<ApiResponse<List<UserSegment>>> getAllSegments() {
        try {
            List<UserSegment> segments = userSegmentService.getAllSegments();
            return ResponseEntity.ok(ApiResponse.success(segments));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取分群列表失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取活跃分群列表", description = "获取所有活跃状态的用户分群")
    @GetMapping("/active")
    public ResponseEntity<ApiResponse<List<UserSegment>>> getActiveSegments() {
        try {
            List<UserSegment> segments = userSegmentService.getActiveSegments();
            return ResponseEntity.ok(ApiResponse.success(segments));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取活跃分群列表失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取分群详情", description = "根据ID获取用户分群详细信息")
    @GetMapping("/{segmentId}")
    public ResponseEntity<ApiResponse<UserSegment>> getSegmentById(
            @Parameter(description = "分群ID", example = "1") @PathVariable Long segmentId) {
        try {
            UserSegment segment = userSegmentService.getSegmentById(segmentId);
            if (segment == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "分群不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success(segment));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取分群详情失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取分群用户列表", description = "获取指定分群的用户列表")
    @GetMapping("/{segmentId}/users")
    public ResponseEntity<ApiResponse<List<UserSegmentResult>>> getSegmentUsers(
            @Parameter(description = "分群ID", example = "1") @PathVariable Long segmentId,
            @Parameter(description = "页码", example = "0") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "每页大小", example = "20") @RequestParam(defaultValue = "20") int size) {
        try {
            List<UserSegmentResult> users = userSegmentService.getSegmentUsers(segmentId, page, size);
            return ResponseEntity.ok(ApiResponse.success(users));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取分群用户列表失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "识别高价值用户", description = "基于消费金额、消费频次、宠物数量、互动活跃度识别高价值用户")
    @PostMapping("/high-value")
    public ResponseEntity<ApiResponse<List<UserSegmentResult>>> identifyHighValueUsers(
            @Parameter(description = "分群规则（可选）") @RequestBody(required = false) UserSegmentRule rule) {
        try {
            List<UserSegmentResult> highValueUsers;
            if (rule != null) {
                highValueUsers = userSegmentService.identifyHighValueUsers(rule);
            } else {
                highValueUsers = userSegmentService.identifyHighValueUsers();
            }
            return ResponseEntity.ok(ApiResponse.success(highValueUsers));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "识别高价值用户失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "识别流失风险用户", description = "基于连续未登录天数、消费间隔增长识别流失风险用户")
    @PostMapping("/churn-risk")
    public ResponseEntity<ApiResponse<List<UserSegmentResult>>> identifyChurnRiskUsers(
            @Parameter(description = "分群规则（可选）") @RequestBody(required = false) UserSegmentRule rule) {
        try {
            List<UserSegmentResult> churnRiskUsers;
            if (rule != null) {
                churnRiskUsers = userSegmentService.identifyChurnRiskUsers(rule);
            } else {
                churnRiskUsers = userSegmentService.identifyChurnRiskUsers();
            }
            return ResponseEntity.ok(ApiResponse.success(churnRiskUsers));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "识别流失风险用户失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "更新分群", description = "更新用户分群信息")
    @PutMapping("/{segmentId}")
    public ResponseEntity<ApiResponse<UserSegment>> updateSegment(
            @Parameter(description = "分群ID", example = "1") @PathVariable Long segmentId,
            @Parameter(description = "分群信息") @Valid @RequestBody UserSegment segment) {
        try {
            segment.setId(segmentId);
            UserSegment updatedSegment = userSegmentService.updateSegment(segment);
            return ResponseEntity.ok(ApiResponse.success("分群更新成功", updatedSegment));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新分群失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "删除分群", description = "删除指定的用户分群")
    @DeleteMapping("/{segmentId}")
    public ResponseEntity<ApiResponse<Void>> deleteSegment(
            @Parameter(description = "分群ID", example = "1") @PathVariable Long segmentId) {
        try {
            boolean deleted = userSegmentService.deleteSegment(segmentId);
            if (!deleted) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "分群不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success("分群删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "删除分群失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "更新分群用户数量", description = "重新计算并更新分群中的用户数量")
    @PostMapping("/{segmentId}/refresh")
    public ResponseEntity<ApiResponse<Void>> updateSegmentUserCount(
            @Parameter(description = "分群ID", example = "1") @PathVariable Long segmentId) {
        try {
            boolean updated = userSegmentService.updateSegmentUserCount(segmentId);
            if (!updated) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "分群不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success("分群用户数量已更新", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新分群用户数量失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "添加用户到分群", description = "将指定用户添加到分群中")
    @PostMapping("/{segmentId}/users")
    public ResponseEntity<ApiResponse<Void>> addUsersToSegment(
            @Parameter(description = "分群ID", example = "1") @PathVariable Long segmentId,
            @Parameter(description = "用户ID列表") @RequestBody List<Integer> userIds) {
        try {
            boolean added = userSegmentService.addUsersToSegment(segmentId, userIds);
            if (!added) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "分群不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success("用户已添加到分群", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "添加用户到分群失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "从分群移除用户", description = "从分群中移除指定用户")
    @DeleteMapping("/{segmentId}/users")
    public ResponseEntity<ApiResponse<Void>> removeUsersFromSegment(
            @Parameter(description = "分群ID", example = "1") @PathVariable Long segmentId,
            @Parameter(description = "用户ID列表") @RequestBody List<Integer> userIds) {
        try {
            boolean removed = userSegmentService.removeUsersFromSegment(segmentId, userIds);
            if (!removed) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "分群不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success("用户已从分群移除", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "从分群移除用户失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "根据规则识别用户", description = "根据自定义规则识别符合条件的用户")
    @PostMapping("/identify")
    public ResponseEntity<ApiResponse<List<UserSegmentResult>>> identifyUsersByRule(
            @Parameter(description = "分群规则") @Valid @RequestBody UserSegmentRule rule) {
        try {
            List<UserSegmentResult> users = userSegmentService.identifyUsersByRule(rule);
            return ResponseEntity.ok(ApiResponse.success(users));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "根据规则识别用户失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "计算用户价值评分", description = "计算指定用户的价值评分（0-100分）")
    @GetMapping("/users/{userId}/value-score")
    public ResponseEntity<ApiResponse<Map<String, Object>>> calculateUserValueScore(
            @Parameter(description = "用户ID", example = "1") @PathVariable Integer userId) {
        try {
            int score = userSegmentService.calculateUserValueScore(userId);
            Map<String, Object> result = new HashMap<>();
            result.put("userId", userId);
            result.put("valueScore", score);
            result.put("level", getValueLevel(score));
            return ResponseEntity.ok(ApiResponse.success(result));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "计算用户价值评分失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "计算用户流失风险评分", description = "计算指定用户的流失风险评分（0-100分，分数越高风险越大）")
    @GetMapping("/users/{userId}/churn-risk-score")
    public ResponseEntity<ApiResponse<Map<String, Object>>> calculateChurnRiskScore(
            @Parameter(description = "用户ID", example = "1") @PathVariable Integer userId) {
        try {
            int score = userSegmentService.calculateChurnRiskScore(userId);
            Map<String, Object> result = new HashMap<>();
            result.put("userId", userId);
            result.put("churnRiskScore", score);
            result.put("riskLevel", getRiskLevel(score));
            return ResponseEntity.ok(ApiResponse.success(result));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "计算用户流失风险评分失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "刷新所有分群", description = "重新计算所有活跃分群的用户数量")
    @PostMapping("/refresh-all")
    public ResponseEntity<ApiResponse<Void>> refreshAllSegments() {
        try {
            userSegmentService.refreshAllSegments();
            return ResponseEntity.ok(ApiResponse.success("所有分群已刷新", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "刷新所有分群失败：" + e.getMessage()));
        }
    }

    private String getValueLevel(int score) {
        if (score >= 80) {
            return "极高价值";
        } else if (score >= 60) {
            return "高价值";
        } else if (score >= 40) {
            return "中等价值";
        } else if (score >= 20) {
            return "低价值";
        } else {
            return "潜在价值";
        }
    }

    private String getRiskLevel(int score) {
        if (score >= 70) {
            return "高风险";
        } else if (score >= 40) {
            return "中风险";
        } else {
            return "低风险";
        }
    }
}
