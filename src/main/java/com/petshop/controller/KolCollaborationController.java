package com.petshop.controller;

import com.petshop.dto.*;
import com.petshop.service.KolCollaborationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;

@Tag(name = "KOL协作管理", description = "KOL协作管理相关接口")
@RestController
@RequestMapping("/api/v1/kol")
@Validated
public class KolCollaborationController {

    @Autowired
    private KolCollaborationService kolCollaborationService;

    @Operation(summary = "创建KOL协作", description = "创建新的KOL协作记录")
    @PostMapping("/collaborations")
    public ResponseEntity<ApiResponse<KolCollaborationDTO>> createCollaboration(
            @Parameter(description = "KOL协作请求") @Valid @RequestBody KolCollaborationRequest request) {
        try {
            KolCollaborationDTO collaboration = kolCollaborationService.createCollaboration(request);
            return ResponseEntity.ok(ApiResponse.success("KOL协作创建成功", collaboration));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "创建KOL协作失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "追踪推广效果", description = "获取指定KOL协作的推广效果数据")
    @GetMapping("/collaborations/{id}/effect")
    public ResponseEntity<ApiResponse<KolPromotionEffectDTO>> trackPromotionEffect(
            @Parameter(description = "协作ID", example = "1") @PathVariable Long id) {
        try {
            KolPromotionEffectDTO effect = kolCollaborationService.trackPromotionEffect(id);
            return ResponseEntity.ok(ApiResponse.success(effect));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取推广效果失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "结算佣金", description = "为指定KOL协作结算佣金")
    @PostMapping("/collaborations/{id}/settle")
    public ResponseEntity<ApiResponse<KolCollaborationDTO>> settleCommission(
            @Parameter(description = "协作ID", example = "1") @PathVariable Long id,
            @Parameter(description = "结算请求") @Valid @RequestBody KolCommissionSettlementRequest request) {
        try {
            KolCollaborationDTO collaboration = kolCollaborationService.settleCommission(id, request);
            return ResponseEntity.ok(ApiResponse.success("佣金结算成功", collaboration));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "佣金结算失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取KOL协作列表", description = "根据KOL名称获取协作列表")
    @GetMapping("/collaborations/kol/{kolName}")
    public ResponseEntity<ApiResponse<List<KolCollaborationDTO>>> getCollaborationsByKol(
            @Parameter(description = "KOL名称", example = "张三") @PathVariable String kolName) {
        List<KolCollaborationDTO> collaborations = kolCollaborationService.getCollaborationsByKol(kolName);
        return ResponseEntity.ok(ApiResponse.success(collaborations));
    }

    @Operation(summary = "获取协作详情", description = "根据ID获取KOL协作详情")
    @GetMapping("/collaborations/{id}")
    public ResponseEntity<ApiResponse<KolCollaborationDTO>> getCollaborationById(
            @Parameter(description = "协作ID", example = "1") @PathVariable Long id) {
        KolCollaborationDTO collaboration = kolCollaborationService.getCollaborationById(id);
        if (collaboration == null) {
            return ResponseEntity.ok(ApiResponse.error(404, "协作记录不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(collaboration));
    }

    @Operation(summary = "获取商家协作列表", description = "根据商家ID获取协作列表")
    @GetMapping("/collaborations/merchant/{merchantId}")
    public ResponseEntity<ApiResponse<List<KolCollaborationDTO>>> getCollaborationsByMerchant(
            @Parameter(description = "商家ID", example = "1") @PathVariable Long merchantId) {
        List<KolCollaborationDTO> collaborations = kolCollaborationService.getCollaborationsByMerchant(merchantId);
        return ResponseEntity.ok(ApiResponse.success(collaborations));
    }

    @Operation(summary = "更新协作状态", description = "更新指定KOL协作的状态")
    @PutMapping("/collaborations/{id}/status")
    public ResponseEntity<ApiResponse<KolCollaborationDTO>> updateCollaborationStatus(
            @Parameter(description = "协作ID", example = "1") @PathVariable Long id,
            @Parameter(description = "状态", example = "COMPLETED") @RequestParam String status) {
        try {
            KolCollaborationDTO collaboration = kolCollaborationService.updateCollaborationStatus(id, status);
            return ResponseEntity.ok(ApiResponse.success("状态更新成功", collaboration));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "更新状态失败：" + e.getMessage()));
        }
    }
}
