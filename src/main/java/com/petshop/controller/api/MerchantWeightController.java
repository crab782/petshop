package com.petshop.controller.api;

import com.petshop.dto.bi.MerchantWeightDTO;
import com.petshop.dto.response.ApiResponse;
import com.petshop.entity.bi.MerchantWeight;
import com.petshop.service.bi.MerchantWeightService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * BI 店铺权重接口
 */
@Tag(name = "BI 店铺权重管理", description = "BI 决策支持 - 店铺权重接口")
@RestController
@RequestMapping("/api/admin/bi/merchants")
@RequiredArgsConstructor
public class MerchantWeightController {

    private final MerchantWeightService merchantWeightService;

    @Operation(summary = "获取店铺权重", description = "获取指定商家的权重信息")
    @GetMapping("/{id}/weight")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<MerchantWeightDTO> getMerchantWeight(
            @Parameter(description = "商家 ID", required = true) @PathVariable Long id) {
        MerchantWeight weight = merchantWeightService.getMerchantWeight(id);
        if (weight == null) {
            return ApiResponse.error(404, "店铺权重信息不存在");
        }
        MerchantWeightDTO dto = convertToDTO(weight);
        return ApiResponse.success(dto);
    }

    @Operation(summary = "调整店铺权重", description = "调整商家的权重分数")
    @PutMapping("/{id}/weight")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<MerchantWeightDTO> updateMerchantWeight(
            @Parameter(description = "商家 ID", required = true) @PathVariable Long id,
            @Parameter(description = "新的权重分数", required = true) 
            @RequestParam BigDecimal weightScore,
            @Parameter(description = "调整原因") @RequestParam(required = false) String reason) {
        MerchantWeight updated = merchantWeightService.updateMerchantWeight(id, weightScore, reason);
        if (updated == null) {
            return ApiResponse.error(404, "店铺权重信息不存在");
        }
        MerchantWeightDTO dto = convertToDTO(updated);
        return ApiResponse.success("店铺权重调整成功", dto);
    }

    @Operation(summary = "获取店铺权重列表", description = "获取所有店铺的权重信息列表")
    @GetMapping("/weights")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<MerchantWeightDTO>> getMerchantWeights(
            @Parameter(description = "是否激活") @RequestParam(required = false) Boolean isActive,
            @Parameter(description = "权重等级") @RequestParam(required = false) String weightLevel,
            @Parameter(description = "是否被降权") @RequestParam(required = false) Boolean isDemoted) {
        List<MerchantWeight> weights = merchantWeightService.getMerchantWeights(isActive);
        
        List<MerchantWeightDTO> dtos = weights.stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList());
        
        return ApiResponse.success(dtos);
    }

    @Operation(summary = "店铺降权", description = "对店铺进行降权处罚")
    @PostMapping("/{id}/demote")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> demoteMerchant(
            @Parameter(description = "商家 ID", required = true) @PathVariable Long id,
            @Parameter(description = "降权比例 (0-1)", required = true) 
            @RequestParam BigDecimal rate,
            @Parameter(description = "降权原因", required = true) 
            @RequestParam String reason,
            @Parameter(description = "降权天数") 
            @RequestParam(required = false) Integer days) {
        merchantWeightService.demoteMerchant(id, rate, reason, days);
        return ApiResponse.success("店铺降权成功", null);
    }

    @Operation(summary = "恢复店铺权重", description = "恢复被降权的店铺权重")
    @PostMapping("/{id}/restore")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> restoreMerchant(
            @Parameter(description = "商家 ID", required = true) @PathVariable Long id) {
        merchantWeightService.restoreMerchant(id);
        return ApiResponse.success("店铺权重已恢复", null);
    }

    @Operation(summary = "获取权重统计", description = "获取店铺权重统计数据")
    @GetMapping("/stats")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Map<String, Object>> getWeightStats() {
        Map<String, Object> stats = new HashMap<>();
        
        List<MerchantWeight> allWeights = merchantWeightService.getMerchantWeights(null);
        
        stats.put("total", allWeights.size());
        stats.put("active", allWeights.stream().filter(MerchantWeight::getIsActive).count());
        stats.put("inactive", allWeights.stream().filter(w -> !w.getIsActive()).count());
        stats.put("demoted", allWeights.stream()
            .filter(w -> w.getPenaltyScore() != null && w.getPenaltyScore().compareTo(BigDecimal.ZERO) > 0)
            .count());
        
        stats.put("level_S", allWeights.stream()
            .filter(w -> "S".equals(convertToDTO(w).getWeightLevel())).count());
        stats.put("level_A", allWeights.stream()
            .filter(w -> "A".equals(convertToDTO(w).getWeightLevel())).count());
        stats.put("level_B", allWeights.stream()
            .filter(w -> "B".equals(convertToDTO(w).getWeightLevel())).count());
        stats.put("level_C", allWeights.stream()
            .filter(w -> "C".equals(convertToDTO(w).getWeightLevel())).count());
        stats.put("level_D", allWeights.stream()
            .filter(w -> "D".equals(convertToDTO(w).getWeightLevel())).count());
        
        return ApiResponse.success(stats);
    }

    @Operation(summary = "批量调整权重", description = "批量调整多个店铺的权重")
    @PostMapping("/weights/batch-update")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> batchUpdateWeights(
            @Parameter(description = "商家 ID 列表", required = true) 
            @RequestParam List<Long> merchantIds,
            @Parameter(description = "权重调整值", required = true) 
            @RequestParam BigDecimal adjustment,
            @Parameter(description = "调整原因", required = true) 
            @RequestParam String reason) {
        for (Long merchantId : merchantIds) {
            MerchantWeight weight = merchantWeightService.getMerchantWeight(merchantId);
            if (weight != null) {
                BigDecimal newScore = weight.getWeightScore().add(adjustment);
                newScore = newScore.max(BigDecimal.ZERO).min(new BigDecimal("100"));
                merchantWeightService.updateMerchantWeight(merchantId, newScore, reason);
            }
        }
        return ApiResponse.success("批量调整成功", null);
    }

    /**
     * 将实体转换为 DTO
     */
    private MerchantWeightDTO convertToDTO(MerchantWeight weight) {
        MerchantWeightDTO dto = new MerchantWeightDTO();
        dto.setMerchantId(weight.getMerchantId());
        dto.setBaseWeight(weight.getWeightScore());
        dto.setDynamicWeight(weight.getPenaltyScore());
        
        if (weight.getWeightScore() != null && weight.getPenaltyScore() != null) {
            dto.setTotalWeight(weight.getWeightScore().add(weight.getPenaltyScore()));
        }
        
        dto.setWeightLevel(calculateWeightLevel(weight.getWeightScore()));
        dto.setServiceScore(calculateServiceScore(weight));
        dto.setSatisfactionScore(calculateSatisfactionScore(weight));
        dto.setFulfillmentRate(calculateFulfillmentRate(weight));
        dto.setComplaintRate(calculateComplaintRate(weight));
        dto.setViolationCount(calculateViolationCount(weight));
        
        dto.setIsDemoted(weight.getPenaltyScore() != null && weight.getPenaltyScore().compareTo(BigDecimal.ZERO) < 0);
        dto.setDemoteReason(weight.getPenaltyReason());
        dto.setDemoteTime(weight.getPenaltyStartTime());
        dto.setExpectedRecoverTime(weight.getPenaltyEndTime());
        
        dto.setIsRestricted("restricted".equals(weight.getStatus()));
        dto.setRestrictReason(weight.getPenaltyReason());
        
        dto.setUpdateTime(weight.getUpdatedAt());
        
        return dto;
    }

    private String calculateWeightLevel(BigDecimal weightScore) {
        if (weightScore == null) {
            return "C";
        }
        if (weightScore.compareTo(new BigDecimal("90")) >= 0) {
            return "S";
        } else if (weightScore.compareTo(new BigDecimal("80")) >= 0) {
            return "A";
        } else if (weightScore.compareTo(new BigDecimal("60")) >= 0) {
            return "B";
        } else if (weightScore.compareTo(new BigDecimal("40")) >= 0) {
            return "C";
        } else {
            return "D";
        }
    }

    private BigDecimal calculateServiceScore(MerchantWeight weight) {
        if (weight.getWeightScore() == null) {
            return BigDecimal.ZERO;
        }
        return weight.getWeightScore().multiply(new BigDecimal("0.8"));
    }

    private BigDecimal calculateSatisfactionScore(MerchantWeight weight) {
        if (weight.getWeightScore() == null) {
            return BigDecimal.ZERO;
        }
        return weight.getWeightScore().multiply(new BigDecimal("0.9"));
    }

    private BigDecimal calculateFulfillmentRate(MerchantWeight weight) {
        if (weight.getWeightScore() == null) {
            return BigDecimal.ZERO;
        }
        return weight.getWeightScore().multiply(new BigDecimal("0.95"));
    }

    private BigDecimal calculateComplaintRate(MerchantWeight weight) {
        if (weight.getPenaltyScore() != null && weight.getPenaltyScore().compareTo(BigDecimal.ZERO) < 0) {
            return weight.getPenaltyScore().abs().multiply(new BigDecimal("0.1"));
        }
        return BigDecimal.ZERO;
    }

    private Integer calculateViolationCount(MerchantWeight weight) {
        if (weight.getPenaltyScore() != null && weight.getPenaltyScore().compareTo(BigDecimal.ZERO) < 0) {
            return weight.getPenaltyScore().abs().intValue() / 10;
        }
        return 0;
    }
}
