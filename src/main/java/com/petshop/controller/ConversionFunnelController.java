package com.petshop.controller;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.FunnelStatisticsDTO;
import com.petshop.entity.ConversionFunnel;
import com.petshop.entity.FunnelStep;
import com.petshop.service.ConversionFunnelService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/tracking/funnels")
public class ConversionFunnelController {

    @jakarta.annotation.Resource
    private ConversionFunnelService conversionFunnelService;

    @PostMapping
    public ResponseEntity<ApiResponse<ConversionFunnel>> createFunnel(@RequestBody ConversionFunnel funnel) {
        try {
            ConversionFunnel created = conversionFunnelService.createFunnel(funnel);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("转化漏斗创建成功", created));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("创建转化漏斗失败：" + e.getMessage()));
        }
    }

    @PostMapping("/{funnelId}/steps")
    public ResponseEntity<ApiResponse<FunnelStep>> trackStep(
            @PathVariable Long funnelId,
            @RequestParam Long userId,
            @RequestParam Integer stepNumber) {
        try {
            FunnelStep step = conversionFunnelService.trackFunnelStep(funnelId, userId, stepNumber);
            return ResponseEntity.ok(ApiResponse.success("漏斗步骤追踪成功", step));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("追踪漏斗步骤失败：" + e.getMessage()));
        }
    }

    @GetMapping("/{funnelId}/statistics")
    public ResponseEntity<ApiResponse<FunnelStatisticsDTO>> getStatistics(
            @PathVariable Long funnelId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startTime,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endTime) {
        try {
            FunnelStatisticsDTO statistics = conversionFunnelService.getFunnelStatistics(funnelId, startTime, endTime);
            return ResponseEntity.ok(ApiResponse.success(statistics));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("获取漏斗统计失败：" + e.getMessage()));
        }
    }

    @GetMapping("/{funnelId}")
    public ResponseEntity<ApiResponse<ConversionFunnel>> getFunnel(@PathVariable Long funnelId) {
        try {
            ConversionFunnel funnel = conversionFunnelService.getFunnelById(funnelId);
            if (funnel == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "转化漏斗不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success(funnel));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("获取转化漏斗失败：" + e.getMessage()));
        }
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<ConversionFunnel>>> getAllFunnels() {
        try {
            List<ConversionFunnel> funnels = conversionFunnelService.getAllFunnels();
            return ResponseEntity.ok(ApiResponse.success(funnels));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("获取转化漏斗列表失败：" + e.getMessage()));
        }
    }

    @DeleteMapping("/{funnelId}")
    public ResponseEntity<ApiResponse<Boolean>> deleteFunnel(@PathVariable Long funnelId) {
        try {
            conversionFunnelService.deleteFunnel(funnelId);
            return ResponseEntity.ok(ApiResponse.success(true, "转化漏斗删除成功"));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("删除转化漏斗失败：" + e.getMessage()));
        }
    }

    @GetMapping("/{funnelId}/users/{userId}/progress")
    public ResponseEntity<ApiResponse<List<FunnelStep>>> getUserProgress(
            @PathVariable Long funnelId,
            @PathVariable Long userId) {
        try {
            List<FunnelStep> progress = conversionFunnelService.getUserFunnelProgress(funnelId, userId);
            return ResponseEntity.ok(ApiResponse.success(progress));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("获取用户漏斗进度失败：" + e.getMessage()));
        }
    }
}
