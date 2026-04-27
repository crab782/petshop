package com.petshop.controller.bi;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.bi.MerchantWeightDTO;
import com.petshop.entity.Merchant;
import com.petshop.entity.bi.MerchantWeight;
import com.petshop.mapper.MerchantMapper;
import com.petshop.mapper.bi.MerchantWeightMapper;
import com.petshop.service.bi.MerchantWeightService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

@Slf4j
@RestController
@RequestMapping("/api/admin/bi/merchants")
@Tag(name = "BI 商家权重", description = "BI 商家权重管理接口")
@RequiredArgsConstructor
@SecurityRequirement(name = "Authorization")
public class MerchantWeightController {

    private final MerchantWeightService merchantWeightService;
    private final MerchantWeightMapper merchantWeightMapper;
    private final MerchantMapper merchantMapper;

    @GetMapping("/{id}/weight")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取商家权重", description = "获取指定商家的权重信息")
    public ApiResponse<MerchantWeightDTO> getMerchantWeight(
            @Parameter(description = "商家 ID", required = true)
            @PathVariable Long id) {
        
        log.info("Request to get merchant weight, merchantId: {}", id);
        
        try {
            MerchantWeight weight = merchantWeightService.getMerchantWeight(id);
            if (weight == null) {
                return ApiResponse.error("商家权重记录不存在");
            }
            
            MerchantWeightDTO dto = convertToDTO(weight);
            
            Merchant merchant = merchantMapper.selectById(id);
            if (merchant != null) {
                dto.setMerchantName(merchant.getName());
            }
            
            calculateWeightLevel(dto);
            
            log.info("Get merchant weight success, merchantId: {}, weightScore: {}", 
                id, weight.getWeightScore());
            return ApiResponse.success(dto);
        } catch (Exception e) {
            log.error("Error getting merchant weight", e);
            return ApiResponse.error("获取商家权重失败：" + e.getMessage());
        }
    }

    @PutMapping("/{id}/weight")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "更新商家权重", description = "更新指定商家的权重分数")
    public ApiResponse<MerchantWeightDTO> updateMerchantWeight(
            @Parameter(description = "商家 ID", required = true)
            @PathVariable Long id,
            
            @Parameter(description = "权重分数 (0-100)", required = true)
            @RequestParam BigDecimal weightScore,
            
            @Parameter(description = "调整原因", required = true)
            @RequestParam String reason) {
        
        log.info("Request to update merchant weight, merchantId: {}, weightScore: {}, reason: {}", 
            id, weightScore, reason);
        
        try {
            if (weightScore.compareTo(BigDecimal.ZERO) < 0 || 
                weightScore.compareTo(BigDecimal.valueOf(100)) > 0) {
                return ApiResponse.error("权重分数必须在 0-100 之间");
            }
            
            MerchantWeight weight = merchantWeightService.updateMerchantWeight(id, weightScore, reason);
            
            MerchantWeightDTO dto = convertToDTO(weight);
            
            Merchant merchant = merchantMapper.selectById(id);
            if (merchant != null) {
                dto.setMerchantName(merchant.getName());
            }
            
            calculateWeightLevel(dto);
            
            log.info("Update merchant weight success, merchantId: {}, weightScore: {}", 
                id, weight.getWeightScore());
            return ApiResponse.success(dto);
        } catch (IllegalArgumentException e) {
            log.error("Error updating merchant weight: {}", e.getMessage());
            return ApiResponse.error(e.getMessage());
        } catch (Exception e) {
            log.error("Error updating merchant weight", e);
            return ApiResponse.error("更新商家权重失败：" + e.getMessage());
        }
    }

    @GetMapping("/weights")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取商家权重列表", description = "获取所有商家的权重信息列表")
    public ApiResponse<Map<String, Object>> getMerchantWeights(
            @Parameter(description = "是否活跃 (可选)")
            @RequestParam(required = false) Boolean isActive,
            
            @Parameter(description = "页码", example = "1")
            @RequestParam(defaultValue = "1") Integer page,
            
            @Parameter(description = "每页数量", example = "20")
            @RequestParam(defaultValue = "20") Integer size) {
        
        log.info("Request to get merchant weights, isActive: {}, page: {}, size: {}", 
            isActive, page, size);
        
        try {
            List<MerchantWeight> weights = merchantWeightService.getMerchantWeights(isActive);
            
            int offset = (page - 1) * size;
            int toIndex = Math.min(offset + size, weights.size());
            List<MerchantWeight> pageWeights = weights.subList(offset, toIndex);
            
            List<MerchantWeightDTO> dtoList = new ArrayList<>();
            for (MerchantWeight weight : pageWeights) {
                MerchantWeightDTO dto = convertToDTO(weight);
                
                Merchant merchant = merchantMapper.selectById(weight.getMerchantId());
                if (merchant != null) {
                    dto.setMerchantName(merchant.getName());
                }
                
                calculateWeightLevel(dto);
                dtoList.add(dto);
            }
            
            Map<String, Object> result = new HashMap<>();
            result.put("list", dtoList);
            result.put("total", weights.size());
            result.put("page", page);
            result.put("size", size);
            result.put("totalPages", (weights.size() + size - 1) / size);
            
            log.info("Get merchant weights success, total: {}", weights.size());
            return ApiResponse.success(result);
        } catch (Exception e) {
            log.error("Error getting merchant weights", e);
            return ApiResponse.error("获取商家权重列表失败：" + e.getMessage());
        }
    }

    @PostMapping("/{id}/demote")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "降权商家", description = "对指定商家进行降权处理")
    public ApiResponse<String> demoteMerchant(
            @Parameter(description = "商家 ID", required = true)
            @PathVariable Long id,
            
            @Parameter(description = "降权比例 (0-100)", required = true)
            @RequestParam BigDecimal rate,
            
            @Parameter(description = "降权原因", required = true)
            @RequestParam String reason,
            
            @Parameter(description = "降权天数 (可选，永久降权则不传)")
            @RequestParam(required = false) Integer days) {
        
        log.info("Request to demote merchant, merchantId: {}, rate: {}, reason: {}, days: {}", 
            id, rate, reason, days);
        
        try {
            if (rate.compareTo(BigDecimal.ZERO) < 0 || 
                rate.compareTo(BigDecimal.valueOf(100)) > 0) {
                return ApiResponse.error("降权比例必须在 0-100 之间");
            }
            
            Merchant merchant = merchantMapper.selectById(id);
            if (merchant == null) {
                return ApiResponse.error("商家不存在");
            }
            
            merchantWeightService.demoteMerchant(id, rate, reason, days);
            
            log.info("Demote merchant success, merchantId: {}, rate: {}, days: {}", 
                id, rate, days);
            return ApiResponse.success("商家降权成功");
        } catch (IllegalArgumentException e) {
            log.error("Error demoting merchant: {}", e.getMessage());
            return ApiResponse.error(e.getMessage());
        } catch (Exception e) {
            log.error("Error demoting merchant", e);
            return ApiResponse.error("商家降权失败：" + e.getMessage());
        }
    }

    @PostMapping("/{id}/restore")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "恢复商家权重", description = "恢复被降权商家的权重")
    public ApiResponse<String> restoreMerchant(
            @Parameter(description = "商家 ID", required = true)
            @PathVariable Long id) {
        
        log.info("Request to restore merchant, merchantId: {}", id);
        
        try {
            Merchant merchant = merchantMapper.selectById(id);
            if (merchant == null) {
                return ApiResponse.error("商家不存在");
            }
            
            merchantWeightService.restoreMerchant(id);
            
            log.info("Restore merchant success, merchantId: {}", id);
            return ApiResponse.success("商家权重恢复成功");
        } catch (Exception e) {
            log.error("Error restoring merchant", e);
            return ApiResponse.error("恢复商家权重失败：" + e.getMessage());
        }
    }

    @GetMapping("/{id}/history")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取权重历史", description = "获取商家权重调整历史记录")
    public ApiResponse<List<Map<String, Object>>> getWeightHistory(
            @Parameter(description = "商家 ID", required = true)
            @PathVariable Long id) {
        
        log.info("Request to get weight history, merchantId: {}", id);
        
        try {
            List<Map<String, Object>> history = new ArrayList<>();
            
            MerchantWeight weight = merchantWeightMapper.selectOne(
                new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<MerchantWeight>()
                    .eq(MerchantWeight::getMerchantId, id)
            );
            
            if (weight != null) {
                Map<String, Object> currentRecord = new HashMap<>();
                currentRecord.put("weightScore", weight.getWeightScore());
                currentRecord.put("searchWeight", weight.getSearchWeight());
                currentRecord.put("penaltyScore", weight.getPenaltyScore());
                currentRecord.put("penaltyReason", weight.getPenaltyReason());
                currentRecord.put("penaltyStartTime", weight.getPenaltyStartTime());
                currentRecord.put("penaltyEndTime", weight.getPenaltyEndTime());
                currentRecord.put("status", weight.getStatus());
                currentRecord.put("isActive", weight.getIsActive());
                currentRecord.put("remark", weight.getRemark());
                currentRecord.put("updatedAt", weight.getUpdatedAt());
                history.add(currentRecord);
            }
            
            log.info("Get weight history success, merchantId: {}", id);
            return ApiResponse.success(history);
        } catch (Exception e) {
            log.error("Error getting weight history", e);
            return ApiResponse.error("获取权重历史失败：" + e.getMessage());
        }
    }

    private MerchantWeightDTO convertToDTO(MerchantWeight weight) {
        MerchantWeightDTO dto = new MerchantWeightDTO();
        dto.setMerchantId(weight.getMerchantId());
        dto.setBaseWeight(weight.getWeightScore());
        dto.setDynamicWeight(weight.getSearchWeight());
        
        BigDecimal totalWeight = weight.getWeightScore()
            .add(weight.getSearchWeight())
            .divide(BigDecimal.valueOf(2), 2, BigDecimal.ROUND_HALF_UP);
        dto.setTotalWeight(totalWeight);
        
        dto.setServiceScore(BigDecimal.valueOf(80));
        dto.setSatisfactionScore(BigDecimal.valueOf(85));
        dto.setFulfillmentRate(BigDecimal.valueOf(90));
        dto.setComplaintRate(BigDecimal.valueOf(5));
        dto.setViolationCount(0);
        
        dto.setIsDemoted(weight.getPenaltyScore() != null && 
            weight.getPenaltyScore().compareTo(BigDecimal.ZERO) > 0);
        dto.setDemoteReason(weight.getPenaltyReason());
        dto.setDemoteTime(weight.getPenaltyStartTime());
        dto.setExpectedRecoverTime(weight.getPenaltyEndTime());
        
        dto.setIsRestricted(!weight.getIsActive());
        dto.setRestrictReason(weight.getStatus());
        dto.setUpdateTime(weight.getUpdatedAt());
        
        return dto;
    }

    private void calculateWeightLevel(MerchantWeightDTO dto) {
        BigDecimal totalWeight = dto.getTotalWeight();
        if (totalWeight == null) {
            dto.setWeightLevel("D");
            return;
        }
        
        if (totalWeight.compareTo(BigDecimal.valueOf(90)) >= 0) {
            dto.setWeightLevel("S");
        } else if (totalWeight.compareTo(BigDecimal.valueOf(80)) >= 0) {
            dto.setWeightLevel("A");
        } else if (totalWeight.compareTo(BigDecimal.valueOf(70)) >= 0) {
            dto.setWeightLevel("B");
        } else if (totalWeight.compareTo(BigDecimal.valueOf(60)) >= 0) {
            dto.setWeightLevel("C");
        } else {
            dto.setWeightLevel("D");
        }
    }
}
