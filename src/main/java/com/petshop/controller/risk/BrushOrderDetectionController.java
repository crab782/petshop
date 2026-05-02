package com.petshop.controller.risk;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.response.ApiResponse;
import com.petshop.dto.risk.BrushOrderDetectionDTO;
import com.petshop.dto.risk.BrushOrderDetectionRequest;
import com.petshop.entity.risk.RiskBrushOrderDetection;
import com.petshop.service.risk.BrushOrderDetectionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * 刷单检测管理 API 控制器
 * 提供刷单检测记录的增删改查、IP 监控、设备监控、频率监控、风险评分等功能
 *
 * @author PetShop
 * @since 2026-04-27
 */
@Tag(name = "刷单检测管理", description = "刷单检测记录管理、IP 监控、设备监控、频率监控、风险评分")
@RestController
@RequestMapping("/api/risk/brush-order")
@RequiredArgsConstructor
public class BrushOrderDetectionController {

    private final BrushOrderDetectionService brushOrderDetectionService;

    /**
     * 创建刷单检测记录
     */
    @Operation(summary = "创建刷单检测记录", description = "添加新的刷单检测记录")
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<BrushOrderDetectionDTO> create(
            @Validated @RequestBody BrushOrderDetectionRequest.CreateRequest request) {
        RiskBrushOrderDetection detection = brushOrderDetectionService.create(request);
        return ApiResponse.success(convertToDTO(detection));
    }

    /**
     * 更新刷单检测记录
     */
    @Operation(summary = "更新刷单检测记录", description = "修改现有刷单检测记录信息")
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<BrushOrderDetectionDTO> update(
            @Parameter(description = "检测记录 ID") @PathVariable Long id,
            @Validated @RequestBody BrushOrderDetectionRequest.UpdateRequest request) {
        request.setId(id);
        RiskBrushOrderDetection detection = brushOrderDetectionService.update(request);
        return ApiResponse.success(convertToDTO(detection));
    }

    /**
     * 删除刷单检测记录
     */
    @Operation(summary = "删除刷单检测记录", description = "从系统中删除刷单检测记录")
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> delete(
            @Parameter(description = "检测记录 ID") @PathVariable Long id) {
        brushOrderDetectionService.delete(id);
        return ApiResponse.success();
    }

    /**
     * 批量审核刷单检测记录
     */
    @Operation(summary = "批量审核", description = "批量审核刷单检测记录")
    @PostMapping("/batch-audit")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> batchAudit(
            @Validated @RequestBody BrushOrderDetectionRequest.BatchAuditRequest request) {
        brushOrderDetectionService.batchAudit(request);
        return ApiResponse.success();
    }

    /**
     * 根据 ID 查询刷单检测记录
     */
    @Operation(summary = "查询刷单检测记录详情", description = "根据 ID 获取刷单检测记录详细信息")
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<BrushOrderDetectionDTO> getById(
            @Parameter(description = "检测记录 ID") @PathVariable Long id) {
        RiskBrushOrderDetection detection = brushOrderDetectionService.getById(id);
        if (detection == null) {
            return ApiResponse.error("刷单检测记录不存在");
        }
        return ApiResponse.success(convertToDTO(detection));
    }

    /**
     * 分页查询刷单检测记录
     */
    @Operation(summary = "分页查询刷单检测记录", description = "分页获取刷单检测记录列表，支持多种筛选条件")
    @GetMapping("/page")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<IPage<BrushOrderDetectionDTO>> getPage(
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") Integer pageNum,
            @Parameter(description = "每页数量") @RequestParam(defaultValue = "10") Integer pageSize,
            @Parameter(description = "订单 ID") @RequestParam(required = false) String orderId,
            @Parameter(description = "用户 ID") @RequestParam(required = false) Integer userId,
            @Parameter(description = "设备 ID") @RequestParam(required = false) String deviceId,
            @Parameter(description = "IP 地址") @RequestParam(required = false) String ipAddress,
            @Parameter(description = "检测类型") @RequestParam(required = false) String detectionType,
            @Parameter(description = "最小置信度") @RequestParam(required = false) BigDecimal minConfidenceScore,
            @Parameter(description = "最大置信度") @RequestParam(required = false) BigDecimal maxConfidenceScore,
            @Parameter(description = "状态") @RequestParam(required = false) String status) {

        BrushOrderDetectionRequest request = BrushOrderDetectionRequest.builder()
                .pageNum(pageNum)
                .pageSize(pageSize)
                .orderId(orderId)
                .userId(userId)
                .deviceId(deviceId)
                .ipAddress(ipAddress)
                .detectionType(detectionType)
                .minConfidenceScore(minConfidenceScore)
                .maxConfidenceScore(maxConfidenceScore)
                .status(status)
                .build();

        Page<RiskBrushOrderDetection> page = brushOrderDetectionService.getPage(request);
        IPage<BrushOrderDetectionDTO> dtoPage = page.convert(this::convertToDTO);

        return ApiResponse.success(dtoPage);
    }

    /**
     * 获取待处理的检测记录
     */
    @Operation(summary = "获取待处理记录", description = "获取所有待审核的刷单检测记录")
    @GetMapping("/pending")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<BrushOrderDetectionDTO>> getPendingDetections() {
        List<RiskBrushOrderDetection> detections = brushOrderDetectionService.getPendingDetections();
        List<BrushOrderDetectionDTO> dtos = detections.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
    }

    /**
     * 获取高风险检测记录
     */
    @Operation(summary = "获取高风险记录", description = "获取置信度>=80 的高风险刷单检测记录")
    @GetMapping("/high-risk")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<BrushOrderDetectionDTO>> getHighRiskDetections() {
        List<RiskBrushOrderDetection> detections = brushOrderDetectionService.getHighRiskDetections();
        List<BrushOrderDetectionDTO> dtos = detections.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
    }

    /**
     * 按 IP 地址查询检测记录
     */
    @Operation(summary = "按 IP 查询", description = "根据 IP 地址查询刷单检测记录")
    @GetMapping("/ip/{ipAddress}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<BrushOrderDetectionDTO>> getByIpAddress(
            @Parameter(description = "IP 地址") @PathVariable String ipAddress) {
        List<RiskBrushOrderDetection> detections = brushOrderDetectionService.getByIpAddress(ipAddress);
        List<BrushOrderDetectionDTO> dtos = detections.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
    }

    /**
     * 按设备 ID 查询检测记录
     */
    @Operation(summary = "按设备查询", description = "根据设备 ID 查询刷单检测记录")
    @GetMapping("/device/{deviceId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<BrushOrderDetectionDTO>> getByDeviceId(
            @Parameter(description = "设备 ID") @PathVariable String deviceId) {
        List<RiskBrushOrderDetection> detections = brushOrderDetectionService.getByDeviceId(deviceId);
        List<BrushOrderDetectionDTO> dtos = detections.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
    }

    /**
     * 按用户 ID 查询检测记录
     */
    @Operation(summary = "按用户查询", description = "根据用户 ID 查询刷单检测记录")
    @GetMapping("/user/{userId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<BrushOrderDetectionDTO>> getByUserId(
            @Parameter(description = "用户 ID") @PathVariable Integer userId) {
        List<RiskBrushOrderDetection> detections = brushOrderDetectionService.getByUserId(userId);
        List<BrushOrderDetectionDTO> dtos = detections.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
    }

    /**
     * 确认刷单行为
     */
    @Operation(summary = "确认刷单", description = "确认刷单行为并处理")
    @PostMapping("/{id}/confirm")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> confirmBrushOrder(
            @Parameter(description = "检测记录 ID") @PathVariable Long id,
            @Parameter(description = "处理人 ID") @RequestParam Integer handlerId,
            @Parameter(description = "处理意见") @RequestParam(required = false) String handleOpinion) {
        brushOrderDetectionService.confirmBrushOrder(id, handlerId, handleOpinion);
        return ApiResponse.success();
    }

    /**
     * 标记为误报
     */
    @Operation(summary = "标记误报", description = "将检测记录标记为误报")
    @PostMapping("/{id}/false-positive")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> markAsFalsePositive(
            @Parameter(description = "检测记录 ID") @PathVariable Long id,
            @Parameter(description = "处理人 ID") @RequestParam Integer handlerId,
            @Parameter(description = "处理意见") @RequestParam(required = false) String handleOpinion) {
        brushOrderDetectionService.markAsFalsePositive(id, handlerId, handleOpinion);
        return ApiResponse.success();
    }

    /**
     * 忽略检测记录
     */
    @Operation(summary = "忽略记录", description = "忽略刷单检测记录")
    @PostMapping("/{id}/ignore")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> ignoreDetection(
            @Parameter(description = "检测记录 ID") @PathVariable Long id,
            @Parameter(description = "处理人 ID") @RequestParam Integer handlerId,
            @Parameter(description = "处理意见") @RequestParam(required = false) String handleOpinion) {
        brushOrderDetectionService.ignoreDetection(id, handlerId, handleOpinion);
        return ApiResponse.success();
    }

    /**
     * 统计各检测类型的记录数量
     */
    @Operation(summary = "按类型统计", description = "统计各检测类型的刷单检测记录数量")
    @GetMapping("/stats/type")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<Map<String, Object>>> countByDetectionType() {
        return ApiResponse.success(brushOrderDetectionService.countByDetectionType());
    }

    /**
     * 统计各状态的记录数量
     */
    @Operation(summary = "按状态统计", description = "统计各状态的刷单检测记录数量")
    @GetMapping("/stats/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<Map<String, Object>>> countByStatus() {
        return ApiResponse.success(brushOrderDetectionService.countByStatus());
    }

    /**
     * 检测 IP 风险
     */
    @Operation(summary = "检测 IP 风险", description = "检测同一 IP 地址的多账号下单行为")
    @PostMapping("/detect/ip")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Map<String, Object>> detectIpRisk(
            @Parameter(description = "IP 地址") @RequestParam String ipAddress,
            @Parameter(description = "用户 ID") @RequestParam Integer userId,
            @Parameter(description = "设备 ID") @RequestParam(required = false) String deviceId,
            @Parameter(description = "订单 ID") @RequestParam String orderId) {

        BigDecimal confidence = brushOrderDetectionService.detectIpRisk(ipAddress, userId, deviceId, orderId);

        Map<String, Object> result = new HashMap<>();
        result.put("ipAddress", ipAddress);
        result.put("confidence", confidence);
        result.put("isRisk", confidence.compareTo(BigDecimal.ZERO) > 0);

        return ApiResponse.success(result);
    }

    /**
     * 检测设备风险
     */
    @Operation(summary = "检测设备风险", description = "检测同一设备 ID 的多账号下单行为")
    @PostMapping("/detect/device")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Map<String, Object>> detectDeviceRisk(
            @Parameter(description = "设备 ID") @RequestParam String deviceId,
            @Parameter(description = "用户 ID") @RequestParam Integer userId,
            @Parameter(description = "订单 ID") @RequestParam String orderId) {

        BigDecimal confidence = brushOrderDetectionService.detectDeviceRisk(deviceId, userId, orderId);

        Map<String, Object> result = new HashMap<>();
        result.put("deviceId", deviceId);
        result.put("confidence", confidence);
        result.put("isRisk", confidence.compareTo(BigDecimal.ZERO) > 0);

        return ApiResponse.success(result);
    }

    /**
     * 检测下单频率风险
     */
    @Operation(summary = "检测频率风险", description = "检测短时间大量下单行为")
    @PostMapping("/detect/frequency")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Map<String, Object>> detectFrequencyRisk(
            @Parameter(description = "用户 ID") @RequestParam Integer userId,
            @Parameter(description = "订单 ID") @RequestParam String orderId) {

        BigDecimal confidence = brushOrderDetectionService.detectFrequencyRisk(userId, orderId);

        Map<String, Object> result = new HashMap<>();
        result.put("userId", userId);
        result.put("confidence", confidence);
        result.put("isRisk", confidence.compareTo(BigDecimal.ZERO) > 0);

        return ApiResponse.success(result);
    }

    /**
     * 计算用户风险评分
     */
    @Operation(summary = "计算风险评分", description = "计算用户的刷单风险评分")
    @GetMapping("/user/{userId}/risk-score")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Map<String, Object>> calculateRiskScore(
            @Parameter(description = "用户 ID") @PathVariable Integer userId) {

        BigDecimal riskScore = brushOrderDetectionService.calculateRiskScore(userId);
        String riskLevel = brushOrderDetectionService.assessRiskLevel(riskScore);

        Map<String, Object> result = new HashMap<>();
        result.put("userId", userId);
        result.put("riskScore", riskScore);
        result.put("riskLevel", riskLevel);

        return ApiResponse.success(result);
    }

    /**
     * 将用户加入黑名单
     */
    @Operation(summary = "加入黑名单", description = "将高风险用户加入黑名单")
    @PostMapping("/user/{userId}/blacklist")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> blacklistUser(
            @Parameter(description = "用户 ID") @PathVariable Integer userId,
            @Parameter(description = "拉黑原因") @RequestParam String reason) {
        brushOrderDetectionService.blacklistUser(userId, reason);
        return ApiResponse.success();
    }

    /**
     * 从黑名单移除用户
     */
    @Operation(summary = "移除黑名单", description = "从黑名单中移除用户")
    @PostMapping("/user/{userId}/remove-blacklist")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> removeFromBlacklist(
            @Parameter(description = "用户 ID") @PathVariable Integer userId) {
        brushOrderDetectionService.removeFromBlacklist(userId);
        return ApiResponse.success();
    }

    /**
     * 转换为 DTO
     */
    private BrushOrderDetectionDTO convertToDTO(RiskBrushOrderDetection entity) {
        if (entity == null) {
            return null;
        }
        return BrushOrderDetectionDTO.builder()
                .id(entity.getId())
                .orderId(entity.getOrderId())
                .userId(entity.getUserId())
                .deviceId(entity.getDeviceId())
                .ipAddress(entity.getIpAddress())
                .detectionType(entity.getDetectionType())
                .confidenceScore(entity.getConfidenceScore())
                .relatedOrders(entity.getRelatedOrders())
                .patternDescription(entity.getPatternDescription())
                .status(entity.getStatus())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }
}
