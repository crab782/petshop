package com.petshop.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.Merchant;
import com.petshop.entity.MerchantExit;
import com.petshop.mapper.MerchantMapper;
import com.petshop.merchant.lifecycle.dto.ExitFreezeRequest;
import com.petshop.merchant.lifecycle.dto.ExitReviewRequest;
import com.petshop.merchant.lifecycle.dto.MerchantExitDTO;
import com.petshop.merchant.lifecycle.dto.MerchantExitRequest;
import com.petshop.merchant.lifecycle.service.MerchantExitService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * 平台端商户退出管理控制器（A24 退出管理）
 */
@Slf4j
@RestController
@RequestMapping("/api/admin/exit")
@Tag(name = "退出管理", description = "平台端商户退出申请查询、审核与冻结解冻接口")
@PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
public class ExitController {

    @Autowired
    private MerchantExitService merchantExitService;

    @Autowired
    private MerchantMapper merchantMapper;

    /**
     * 退出申请列表（分页 + 条件查询）
     */
    @GetMapping("/list")
    @Operation(summary = "退出申请列表", description = "分页查询商户退出申请，支持关键字、审核状态、退出状态、退出类型与时间范围筛选")
    public ApiResponse<Map<String, Object>> list(
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") Integer page,
            @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") Integer pageSize,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String reviewStatus,
            @RequestParam(required = false) String exitType,
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate) {
        Map<String, Object> params = new LinkedHashMap<>();
        params.put("keyword", keyword);
        params.put("status", status);
        params.put("reviewStatus", reviewStatus);
        params.put("exitType", exitType);
        params.put("startDate", startDate);
        params.put("endDate", endDate);

        Page<MerchantExit> mpPage = merchantExitService.getExitList(params, page, pageSize);
        List<MerchantExitDTO> records = toDtoList(mpPage.getRecords());

        Map<String, Object> result = new HashMap<>();
        result.put("records", records);
        result.put("total", mpPage.getTotal());
        result.put("page", mpPage.getCurrent());
        result.put("pageSize", mpPage.getSize());
        result.put("pages", mpPage.getPages());
        return ApiResponse.success(result);
    }

    /**
     * 退出申请详情
     */
    @GetMapping("/{id}")
    @Operation(summary = "退出申请详情", description = "根据退出申请 ID 查询详情")
    public ApiResponse<MerchantExitDTO> detail(
            @Parameter(description = "退出申请 ID") @PathVariable Integer id) {
        MerchantExit entity = merchantExitService.getExitById(id.longValue());
        if (entity == null) {
            return ApiResponse.notFound("退出申请不存在");
        }
        return ApiResponse.success(toDto(entity, getMerchantName(entity.getMerchantId())));
    }

    /**
     * 提交退出申请
     */
    @PostMapping
    @Operation(summary = "提交退出申请", description = "商户提交退出申请")
    public ApiResponse<MerchantExitDTO> apply(@RequestBody MerchantExitRequest request) {
        try {
            MerchantExit entity = merchantExitService.applyExit(request);
            return ApiResponse.success("退出申请提交成功", toDto(entity, getMerchantName(entity.getMerchantId())));
        } catch (IllegalArgumentException e) {
            return ApiResponse.badRequest(e.getMessage());
        }
    }

    /**
     * 审核退出申请（通过/驳回）
     */
    @PutMapping("/{id}/review")
    @Operation(summary = "审核退出申请", description = "平台管理员审核通过或驳回退出申请")
    public ApiResponse<MerchantExitDTO> review(
            @Parameter(description = "退出申请 ID") @PathVariable Integer id,
            @RequestBody ExitReviewRequest request) {
        if (request == null) {
            return ApiResponse.badRequest("审核请求不能为空");
        }
        if (request.getId() == null) {
            request.setId(id);
        }
        try {
            MerchantExit entity = merchantExitService.reviewExit(request);
            return ApiResponse.success("审核成功", toDto(entity, getMerchantName(entity.getMerchantId())));
        } catch (IllegalArgumentException e) {
            return ApiResponse.badRequest(e.getMessage());
        }
    }

    /**
     * 冻结商户
     */
    @PostMapping("/freeze")
    @Operation(summary = "冻结商户", description = "平台管理员冻结商户，标记退出状态为已冻结")
    public ApiResponse<MerchantExitDTO> freeze(@RequestBody ExitFreezeRequest request) {
        try {
            MerchantExit entity = merchantExitService.freezeMerchant(request);
            return ApiResponse.success("冻结成功", toDto(entity, getMerchantName(entity.getMerchantId())));
        } catch (IllegalArgumentException e) {
            return ApiResponse.badRequest(e.getMessage());
        }
    }

    /**
     * 解冻商户
     */
    @PostMapping("/{merchantId}/unfreeze")
    @Operation(summary = "解冻商户", description = "平台管理员解除商户冻结状态")
    public ApiResponse<MerchantExitDTO> unfreeze(
            @Parameter(description = "商户 ID") @PathVariable Integer merchantId,
            @RequestParam(required = false) Integer operatorId) {
        try {
            MerchantExit entity = merchantExitService.unfreezeMerchant(merchantId, operatorId);
            return ApiResponse.success("解冻成功", toDto(entity, getMerchantName(entity.getMerchantId())));
        } catch (IllegalArgumentException e) {
            return ApiResponse.badRequest(e.getMessage());
        }
    }

    /**
     * 退出资格检查
     */
    @GetMapping("/check-eligibility")
    @Operation(summary = "退出资格检查", description = "检查指定商户是否满足退出条件")
    public ApiResponse<Map<String, Object>> checkEligibility(
            @Parameter(description = "商户 ID") @RequestParam Integer merchantId) {
        return ApiResponse.success(merchantExitService.checkExitEligibility(merchantId));
    }

    /**
     * 退出申请统计
     */
    @GetMapping("/statistics")
    @Operation(summary = "退出申请统计", description = "按审核状态与退出状态统计退出申请数量")
    public ApiResponse<Map<String, Object>> statistics() {
        return ApiResponse.success(merchantExitService.getStatistics());
    }

    private List<MerchantExitDTO> toDtoList(List<MerchantExit> list) {
        if (list == null || list.isEmpty()) {
            return Collections.emptyList();
        }
        Set<Integer> merchantIds = list.stream()
                .map(MerchantExit::getMerchantId)
                .filter(id -> id != null)
                .collect(Collectors.toSet());
        Map<Integer, String> merchantNames = new HashMap<>();
        if (!merchantIds.isEmpty()) {
            List<Merchant> merchants = merchantMapper.selectBatchIds(merchantIds);
            if (merchants != null) {
                for (Merchant merchant : merchants) {
                    merchantNames.put(merchant.getId(), merchant.getName());
                }
            }
        }
        return list.stream()
                .map(entity -> toDto(entity, merchantNames.get(entity.getMerchantId())))
                .collect(Collectors.toList());
    }

    private String getMerchantName(Integer merchantId) {
        if (merchantId == null) {
            return null;
        }
        Merchant merchant = merchantMapper.selectById(merchantId);
        return merchant == null ? null : merchant.getName();
    }

    private MerchantExitDTO toDto(MerchantExit entity, String merchantName) {
        MerchantExitDTO dto = new MerchantExitDTO();
        BeanUtils.copyProperties(entity, dto);
        dto.setMerchantName(merchantName);
        dto.setExitTypeLabel(getExitTypeLabel(entity.getExitType()));
        dto.setReviewStatusLabel(getReviewStatusLabel(entity.getReviewStatus()));
        dto.setStatusLabel(getStatusLabel(entity.getStatus()));
        return dto;
    }

    private String getExitTypeLabel(String exitType) {
        if (exitType == null) {
            return "";
        }
        return switch (exitType.trim().toLowerCase()) {
            case "voluntary" -> "主动退出";
            case "forced" -> "强制清退";
            default -> exitType;
        };
    }

    private String getReviewStatusLabel(String reviewStatus) {
        if (reviewStatus == null) {
            return "";
        }
        return switch (reviewStatus.trim().toLowerCase()) {
            case "pending" -> "待审核";
            case "applying" -> "申请中";
            case "reviewing" -> "审核中";
            case "approved" -> "已通过";
            case "rejected" -> "已驳回";
            case "settling" -> "结算中";
            case "completed" -> "已完成";
            default -> reviewStatus;
        };
    }

    private String getStatusLabel(String status) {
        if (status == null) {
            return "";
        }
        return switch (status.trim().toLowerCase()) {
            case "active" -> "正常";
            case "frozen" -> "已冻结";
            case "settling" -> "结算中";
            case "cancelled" -> "已注销";
            default -> status;
        };
    }
}
