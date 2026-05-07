package com.petshop.merchant.lifecycle.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.MerchantExit;
import com.petshop.merchant.lifecycle.dto.ExitFreezeRequest;
import com.petshop.merchant.lifecycle.dto.ExitReviewRequest;
import com.petshop.merchant.lifecycle.dto.MerchantExitDTO;
import com.petshop.merchant.lifecycle.dto.MerchantExitRequest;
import com.petshop.merchant.lifecycle.service.MerchantExitService;
import com.petshop.security.annotation.RequirePermission;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * 商户退出控制器
 * <p>
 * 提供商户退出的 RESTful API 接口，包括申请退出、审核退出、冻结/解冻商户、
 * 查询退出列表等功能
 * </p>
 *
 * @author PetShop
 * @since 2026-05-07
 */
@Slf4j
@Tag(name = "商户退出管理", description = "提供商户退出的相关 API 接口")
@RestController
@RequestMapping("/api/merchant/exit")
public class MerchantExitController {

    @Autowired
    private MerchantExitService merchantExitService;

    /**
     * 申请退出
     *
     * @param request 退出申请请求 DTO
     * @return 创建的退出申请信息
     */
    @Operation(summary = "申请退出", description = "商户提交退出申请")
    @PostMapping
    @RequirePermission(value = {"merchant:exit:apply"})
    public ResponseEntity<ApiResponse<MerchantExitDTO>> applyExit(
            @Valid @RequestBody MerchantExitRequest request) {
        log.info("收到商户退出申请：{}", request);

        MerchantExit exit = merchantExitService.applyExit(request);
        MerchantExitDTO dto = convertToDTO(exit);

        return ResponseEntity.ok(ApiResponse.success("退出申请提交成功", dto));
    }

    /**
     * 根据 ID 查询退出详情
     *
     * @param id 退出申请 ID
     * @return 退出详情
     */
    @Operation(summary = "查询退出详情", description = "根据退出申请 ID 查询详情")
    @GetMapping("/{id}")
    @RequirePermission(value = {"merchant:exit:view"})
    public ResponseEntity<ApiResponse<MerchantExitDTO>> getExitById(
            @PathVariable @Parameter(description = "退出申请 ID") Long id) {
        log.info("查询退出详情，ID: {}", id);

        MerchantExit exit = merchantExitService.getExitById(id);
        if (exit == null) {
            return ResponseEntity.ok(ApiResponse.error("退出申请不存在"));
        }

        MerchantExitDTO dto = convertToDTO(exit);
        return ResponseEntity.ok(ApiResponse.success(dto));
    }

    /**
     * 审核退出申请（管理端）
     *
     * @param id 退出申请 ID
     * @param request 审核请求 DTO
     * @return 审核结果
     */
    @Operation(summary = "审核退出申请", description = "平台管理员审核商户退出申请")
    @PutMapping("/{id}/review")
    @RequirePermission(value = {"admin:exit:review"})
    public ResponseEntity<ApiResponse<MerchantExitDTO>> reviewExit(
            @PathVariable @Parameter(description = "退出申请 ID") Long id,
            @Valid @RequestBody ExitReviewRequest request) {
        log.info("审核退出申请，ID: {}, 审核结果: {}", id, request.getReviewResult());

        request.setId(id.intValue());
        MerchantExit exit = merchantExitService.reviewExit(request);
        MerchantExitDTO dto = convertToDTO(exit);

        return ResponseEntity.ok(ApiResponse.success("审核完成", dto));
    }

    /**
     * 冻结商户（管理端）
     *
     * @param request 冻结请求 DTO
     * @return 冻结结果
     */
    @Operation(summary = "冻结商户", description = "平台管理员冻结违规商户")
    @PostMapping("/freeze")
    @RequirePermission(value = {"admin:exit:freeze"})
    public ResponseEntity<ApiResponse<MerchantExitDTO>> freezeMerchant(
            @Valid @RequestBody ExitFreezeRequest request) {
        log.info("冻结商户，merchantId: {}", request.getMerchantId());

        MerchantExit exit = merchantExitService.freezeMerchant(request);
        MerchantExitDTO dto = convertToDTO(exit);

        return ResponseEntity.ok(ApiResponse.success("商户已冻结", dto));
    }

    /**
     * 解冻商户（管理端）
     *
     * @param merchantId 商户 ID
     * @return 解冻结果
     */
    @Operation(summary = "解冻商户", description = "平台管理员解冻商户")
    @PostMapping("/{merchantId}/unfreeze")
    @RequirePermission(value = {"admin:exit:unfreeze"})
    public ResponseEntity<ApiResponse<MerchantExitDTO>> unfreezeMerchant(
            @PathVariable @Parameter(description = "商户 ID") Integer merchantId) {
        log.info("解冻商户，merchantId: {}", merchantId);

        // 获取当前操作人 ID（实际应从 SecurityContext 获取）
        Integer operatorId = 1;
        MerchantExit exit = merchantExitService.unfreezeMerchant(merchantId, operatorId);
        MerchantExitDTO dto = convertToDTO(exit);

        return ResponseEntity.ok(ApiResponse.success("商户已解冻", dto));
    }

    /**
     * 退出列表查询（管理端）
     *
     * @param page 页码
     * @param size 每页大小
     * @param exitType 退出类型
     * @param reviewStatus 审核状态
     * @param status 退出状态
     * @param keyword 关键字
     * @return 退出列表
     */
    @Operation(summary = "退出列表", description = "查询退出申请列表（管理端）")
    @GetMapping("/list")
    @RequirePermission(value = {"admin:exit:list"})
    public ResponseEntity<ApiResponse<Map<String, Object>>> getExitList(
            @RequestParam(defaultValue = "1") @Parameter(description = "页码") int page,
            @RequestParam(defaultValue = "10") @Parameter(description = "每页大小") int size,
            @RequestParam(required = false) @Parameter(description = "退出类型") String exitType,
            @RequestParam(required = false) @Parameter(description = "审核状态") String reviewStatus,
            @RequestParam(required = false) @Parameter(description = "退出状态") String status,
            @RequestParam(required = false) @Parameter(description = "关键字") String keyword) {
        log.info("查询退出列表，页码：{}, 大小：{}", page, size);

        Map<String, Object> params = new HashMap<>();
        if (exitType != null) params.put("exitType", exitType);
        if (reviewStatus != null) params.put("reviewStatus", reviewStatus);
        if (status != null) params.put("status", status);
        if (keyword != null) params.put("keyword", keyword);

        Page<MerchantExit> mpPage = merchantExitService.getExitList(params, page, size);

        List<MerchantExitDTO> records = mpPage.getRecords().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());

        Map<String, Object> result = new HashMap<>();
        result.put("records", records);
        result.put("total", mpPage.getTotal());
        result.put("pages", mpPage.getPages());
        result.put("current", mpPage.getCurrent());
        result.put("size", mpPage.getSize());

        return ResponseEntity.ok(ApiResponse.success(result));
    }

    /**
     * 检查退出条件
     *
     * @param merchantId 商户 ID
     * @return 检查结果
     */
    @Operation(summary = "检查退出条件", description = "检查商户是否满足退出条件")
    @GetMapping("/check-eligibility")
    @RequirePermission(value = {"merchant:exit:check"})
    public ResponseEntity<ApiResponse<Map<String, Object>>> checkExitEligibility(
            @RequestParam @Parameter(description = "商户 ID") Integer merchantId) {
        log.info("检查商户退出条件，merchantId: {}", merchantId);

        Map<String, Object> result = merchantExitService.checkExitEligibility(merchantId);
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    /**
     * 将实体转换为 DTO
     *
     * @param exit 退出实体
     * @return 退出 DTO
     */
    private MerchantExitDTO convertToDTO(MerchantExit exit) {
        MerchantExitDTO dto = new MerchantExitDTO();
        BeanUtils.copyProperties(exit, dto);

        if (exit != null) {
            dto.setExitTypeLabel(getExitTypeLabel(exit.getExitType()));
            dto.setReviewStatusLabel(getReviewStatusLabel(exit.getReviewStatus()));
            dto.setStatusLabel(getStatusLabel(exit.getStatus()));
        }

        return dto;
    }

    /**
     * 获取退出类型标签
     */
    private String getExitTypeLabel(String exitType) {
        if (exitType == null) return "";
        switch (exitType) {
            case "voluntary":
                return "主动退出";
            case "forced":
                return "强制清退";
            default:
                return exitType;
        }
    }

    /**
     * 获取审核状态标签
     */
    private String getReviewStatusLabel(String reviewStatus) {
        if (reviewStatus == null) return "";
        switch (reviewStatus) {
            case "applying":
                return "申请中";
            case "reviewing":
                return "审核中";
            case "approved":
                return "已批准";
            case "rejected":
                return "已驳回";
            case "completed":
                return "已完成";
            default:
                return reviewStatus;
        }
    }

    /**
     * 获取退出状态标签
     */
    private String getStatusLabel(String status) {
        if (status == null) return "";
        switch (status) {
            case "active":
                return "正常";
            case "frozen":
                return "已冻结";
            case "settling":
                return "结算中";
            case "cancelled":
                return "已注销";
            default:
                return status;
        }
    }
}
