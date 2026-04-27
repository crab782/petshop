package com.petshop.finance.controller;

import com.petshop.dto.ApiResponse;
import com.petshop.finance.entity.CreditAssessment;
import com.petshop.finance.service.CreditAssessmentService;
import com.petshop.entity.User;
import com.petshop.entity.Merchant;
import com.petshop.mapper.UserMapper;
import com.petshop.mapper.MerchantMapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 信用评估控制器
 */
@RestController
@RequestMapping("/api/finance/credit")
@Tag(name = "信用评估管理", description = "信用评估相关API")
public class CreditAssessmentController {

    @Autowired
    private CreditAssessmentService creditAssessmentService;

    @Autowired
    private UserMapper userMapper;

    @Autowired
    private MerchantMapper merchantMapper;

    @GetMapping("/my-score")
    @Operation(summary = "我的信用评分", description = "获取当前用户的最新信用评分")
    public ResponseEntity<ApiResponse<CreditAssessment>> getMyCreditScore() {
        Integer userId = getCurrentUserId();
        if (userId == null) {
            return ResponseEntity.ok(ApiResponse.error(401, "未登录"));
        }

        CreditAssessment assessment = creditAssessmentService.findLatestByUserId(userId);
        if (assessment == null) {
            assessment = creditAssessmentService.assessUserCredit(userId);
        } else if (!creditAssessmentService.isAssessmentValid(assessment)) {
            assessment = creditAssessmentService.assessUserCredit(userId);
        }

        return ResponseEntity.ok(ApiResponse.success(assessment));
    }

    @PostMapping("/assess")
    @Operation(summary = "执行信用评估", description = "对用户或商家执行信用评估")
    public ResponseEntity<ApiResponse<CreditAssessment>> assessCredit(
            @Parameter(description = "用户ID") @RequestParam(required = false) Integer userId,
            @Parameter(description = "商家ID") @RequestParam(required = false) Integer merchantId) {

        CreditAssessment assessment;
        if (userId != null) {
            User user = userMapper.selectById(userId);
            if (user == null) {
                return ResponseEntity.ok(ApiResponse.error(404, "用户不存在"));
            }
            assessment = creditAssessmentService.assessUserCredit(userId);
        } else if (merchantId != null) {
            Merchant merchant = merchantMapper.selectById(merchantId);
            if (merchant == null) {
                return ResponseEntity.ok(ApiResponse.error(404, "商家不存在"));
            }
            assessment = creditAssessmentService.assessMerchantCredit(merchantId);
        } else {
            return ResponseEntity.ok(ApiResponse.error(400, "请提供用户ID或商家ID"));
        }

        return ResponseEntity.ok(ApiResponse.success("信用评估完成", assessment));
    }

    @GetMapping("/{id}")
    @Operation(summary = "查询信用评估详情", description = "根据ID查询信用评估记录")
    public ResponseEntity<ApiResponse<CreditAssessment>> getAssessmentById(
            @Parameter(description = "评估记录ID") @PathVariable Integer id) {
        CreditAssessment assessment = creditAssessmentService.findById(id);
        if (assessment == null) {
            return ResponseEntity.ok(ApiResponse.error(404, "评估记录不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(assessment));
    }

    @GetMapping("/user/{userId}")
    @Operation(summary = "查询用户信用评估记录", description = "查询指定用户的所有信用评估记录")
    @PreAuthorize("hasRole('ADMIN') or #userId == authentication.principal.id")
    public ResponseEntity<ApiResponse<List<CreditAssessment>>> getUserAssessments(
            @Parameter(description = "用户ID") @PathVariable Integer userId) {
        List<CreditAssessment> assessments = creditAssessmentService.findAllByUserId(userId);
        return ResponseEntity.ok(ApiResponse.success(assessments));
    }

    @GetMapping("/merchant/{merchantId}")
    @Operation(summary = "查询商家信用评估记录", description = "查询指定商家的所有信用评估记录")
    public ResponseEntity<ApiResponse<List<CreditAssessment>>> getMerchantAssessments(
            @Parameter(description = "商家ID") @PathVariable Integer merchantId) {
        List<CreditAssessment> assessments = creditAssessmentService.findAllByMerchantId(merchantId);
        return ResponseEntity.ok(ApiResponse.success(assessments));
    }

    @GetMapping("/level/{creditLevel}")
    @Operation(summary = "按信用等级查询", description = "查询指定信用等级的评估记录")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<CreditAssessment>>> getByCreditLevel(
            @Parameter(description = "信用等级") @PathVariable String creditLevel) {
        List<CreditAssessment> assessments = creditAssessmentService.findByCreditLevel(creditLevel);
        return ResponseEntity.ok(ApiResponse.success(assessments));
    }

    @GetMapping("/risk/{riskLevel}")
    @Operation(summary = "按风险等级查询", description = "查询指定风险等级的评估记录")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<CreditAssessment>>> getByRiskLevel(
            @Parameter(description = "风险等级") @PathVariable String riskLevel) {
        List<CreditAssessment> assessments = creditAssessmentService.findByRiskLevel(riskLevel);
        return ResponseEntity.ok(ApiResponse.success(assessments));
    }

    @GetMapping("/time-range")
    @Operation(summary = "按时间范围查询", description = "查询指定时间范围内的评估记录")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<CreditAssessment>>> getByTimeRange(
            @Parameter(description = "开始时间") @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startTime,
            @Parameter(description = "结束时间") @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endTime) {
        List<CreditAssessment> assessments = creditAssessmentService.findByTimeRange(startTime, endTime);
        return ResponseEntity.ok(ApiResponse.success(assessments));
    }

    @GetMapping("/score-below/{score}")
    @Operation(summary = "查询低分记录", description = "查询信用评分低于指定值的记录")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<CreditAssessment>>> getByScoreBelow(
            @Parameter(description = "信用评分阈值") @PathVariable Integer score) {
        List<CreditAssessment> assessments = creditAssessmentService.findByScoreBelow(score);
        return ResponseEntity.ok(ApiResponse.success(assessments));
    }

    @GetMapping("/score-range")
    @Operation(summary = "按评分范围查询", description = "查询信用评分在指定范围内的记录")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<CreditAssessment>>> getByScoreRange(
            @Parameter(description = "最小评分") @RequestParam Integer minScore,
            @Parameter(description = "最大评分") @RequestParam Integer maxScore) {
        List<CreditAssessment> assessments = creditAssessmentService.findByScoreRange(minScore, maxScore);
        return ResponseEntity.ok(ApiResponse.success(assessments));
    }

    @GetMapping("/statistics")
    @Operation(summary = "信用评估统计", description = "获取信用评估统计数据")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getStatistics() {
        Map<String, Object> statistics = creditAssessmentService.getCreditStatistics();
        return ResponseEntity.ok(ApiResponse.success(statistics));
    }

    @GetMapping("/calculate-score")
    @Operation(summary = "计算信用评分", description = "计算用户或商家的信用评分（不保存记录）")
    public ResponseEntity<ApiResponse<Integer>> calculateScore(
            @Parameter(description = "用户ID") @RequestParam(required = false) Integer userId,
            @Parameter(description = "商家ID") @RequestParam(required = false) Integer merchantId) {
        int score = creditAssessmentService.calculateCreditScore(userId, merchantId);
        return ResponseEntity.ok(ApiResponse.success(score));
    }

    @GetMapping("/level-info")
    @Operation(summary = "信用等级信息", description = "获取信用等级评定信息")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getLevelInfo(
            @Parameter(description = "信用评分") @RequestParam Integer score) {
        String creditLevel = creditAssessmentService.determineCreditLevel(score);
        String riskLevel = creditAssessmentService.determineRiskLevel(score);

        Map<String, Object> info = Map.of(
                "creditScore", score,
                "creditLevel", creditLevel,
                "riskLevel", riskLevel
        );

        return ResponseEntity.ok(ApiResponse.success(info));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "删除评估记录", description = "删除指定的信用评估记录")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Boolean>> deleteAssessment(
            @Parameter(description = "评估记录ID") @PathVariable Integer id) {
        creditAssessmentService.delete(id);
        return ResponseEntity.ok(ApiResponse.success(true, "删除成功"));
    }

    private Integer getCurrentUserId() {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            if (authentication != null && authentication.getPrincipal() instanceof User) {
                return ((User) authentication.getPrincipal()).getId();
            }
            if (authentication != null && authentication.getName() != null) {
                User user = userMapper.selectByEmail(authentication.getName());
                if (user != null) {
                    return user.getId();
                }
            }
        } catch (Exception e) {
            return null;
        }
        return null;
    }
}
