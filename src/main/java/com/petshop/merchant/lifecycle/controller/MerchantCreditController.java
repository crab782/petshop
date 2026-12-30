package com.petshop.merchant.lifecycle.controller;

import com.petshop.merchant.lifecycle.dto.CreditAdjustRequest;
import com.petshop.merchant.lifecycle.dto.CreditScoreLogDTO;
import com.petshop.merchant.lifecycle.dto.MerchantCreditDTO;
import com.petshop.merchant.lifecycle.service.MerchantCreditService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * 商户信用 Controller
 *
 * 提供商户信用管理的 API 接口，包括查询、调整、日志、统计等功能。
 */
@Slf4j
@RestController
@RequestMapping("/api/merchant/credit")
@RequiredArgsConstructor
@Tag(name = "商户信用管理", description = "商户信用评级相关接口")
public class MerchantCreditController {

    private final MerchantCreditService merchantCreditService;

    @Operation(summary = "查询商户信用", description = "根据商户 ID 查询商户信用信息（含分数与额度）")
    @GetMapping("/{merchantId}")
    public Map<String, Object> getCreditByMerchantId(
            @Parameter(description = "商户 ID") @PathVariable Long merchantId) {
        return ok(merchantCreditService.getCreditByMerchantId(merchantId), "success");
    }

    @Operation(summary = "获取信用分数详情", description = "获取商户信用分数与额度详细信息")
    @GetMapping("/score")
    public Map<String, Object> getCreditScoreDetail(
            @Parameter(description = "商户 ID") @RequestParam Long merchantId) {
        return ok(merchantCreditService.getCreditScoreDetail(merchantId), "success");
    }

    @Operation(summary = "手动调整信用", description = "管理端手动调整商户信用分数并记录日志")
    @PutMapping("/{id}/adjust")
    public Map<String, Object> adjustCredit(
            @Parameter(description = "商户 ID") @PathVariable Long id,
            @Valid @RequestBody CreditAdjustRequest request) {
        request.setMerchantId(id);
        MerchantCreditDTO credit = merchantCreditService.adjustCredit(request);
        return ok(credit, "信用调整成功");
    }

    @Operation(summary = "信用列表", description = "管理端分页查询商户信用列表")
    @GetMapping("/list")
    public Map<String, Object> getCreditList(
            @Parameter(description = "商户名称") @RequestParam(required = false) String merchantName,
            @Parameter(description = "信用等级") @RequestParam(required = false) String creditLevel,
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") int pageNum,
            @Parameter(description = "每页数量") @RequestParam(defaultValue = "10") int pageSize) {
        return ok(merchantCreditService.getCreditList(merchantName, creditLevel, pageNum, pageSize), "success");
    }

    @Operation(summary = "信用统计", description = "管理端获取商户信用统计数据")
    @GetMapping("/statistics")
    public Map<String, Object> getCreditStatistics() {
        return ok(merchantCreditService.getCreditStatistics(), "success");
    }

    @Operation(summary = "信用调整日志列表", description = "管理端分页查询信用调整日志")
    @GetMapping("/logs")
    public Map<String, Object> getCreditLogList(
            @Parameter(description = "商户 ID") @RequestParam(required = false) Long merchantId,
            @Parameter(description = "事件类型") @RequestParam(required = false) String eventType,
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") int pageNum,
            @Parameter(description = "每页数量") @RequestParam(defaultValue = "10") int pageSize) {
        return ok(merchantCreditService.getCreditLogList(merchantId, eventType, pageNum, pageSize), "success");
    }

    @Operation(summary = "获取信用日志", description = "获取指定商户信用变更日志")
    @GetMapping("/{merchantId}/logs")
    public Map<String, Object> getCreditLogs(
            @Parameter(description = "商户 ID") @PathVariable Long merchantId) {
        List<CreditScoreLogDTO> logs = merchantCreditService.getCreditLogs(merchantId);
        return ok(logs, "success");
    }

    private Map<String, Object> ok(Object data, String message) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("code", 200);
        result.put("message", message);
        result.put("data", data);
        return result;
    }
}
