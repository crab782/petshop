package com.petshop.controller.api.admin;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.BatchStatusUpdateRequest;
import com.petshop.dto.PricingRuleRequest;
import com.petshop.dto.PricingRuleResponse;
import com.petshop.dto.PromotionRuleRequest;
import com.petshop.dto.PromotionRuleResponse;
import com.petshop.dto.AppointmentRuleRequest;
import com.petshop.dto.AppointmentRuleResponse;
import com.petshop.dto.TransactionRuleRequest;
import com.petshop.dto.TransactionRuleResponse;
import com.petshop.dto.PlatformSettingRequest;
import com.petshop.dto.PlatformSettingResponse;
import com.petshop.security.annotation.RequirePermission;
import com.petshop.service.platform.PlatformSettingService;
import com.petshop.service.platform.PricingRuleService;
import com.petshop.service.platform.PromotionRuleService;
import com.petshop.service.platform.AppointmentRuleService;
import com.petshop.service.platform.TransactionRuleService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/platform")
@Tag(name = "平台设置管理 API", description = "平台管理员使用的平台设置相关 API 接口")
@SecurityRequirement(name = "sessionAuth")
public class PlatformSettingController {

    @Autowired
    private PlatformSettingService platformSettingService;

    @Autowired
    private PricingRuleService pricingRuleService;

    @Autowired
    private PromotionRuleService promotionRuleService;

    @Autowired
    private AppointmentRuleService appointmentRuleService;

    @Autowired
    private TransactionRuleService transactionRuleService;

    private Integer getCurrentUserId(HttpSession session) {
        Object userId = session != null ? session.getAttribute("userId") : null;
        if (userId instanceof Integer) {
            return (Integer) userId;
        }
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.isAuthenticated()
                && !(authentication instanceof AnonymousAuthenticationToken)) {
            return 1;
        }
        throw new RuntimeException("未登录或登录已过期");
    }

    @Operation(summary = "获取平台设置列表", description = "获取所有平台设置")
    @RequirePermission(value = {"platform:setting:view"}, roles = {"admin"})
    @GetMapping("/settings")
    public ResponseEntity<ApiResponse<List<PlatformSettingResponse>>> getSettings(HttpSession session) {
        getCurrentUserId(session);
        List<PlatformSettingResponse> settings = platformSettingService.getAllSettings();
        return ResponseEntity.ok(ApiResponse.success(settings));
    }

    @Operation(summary = "获取平台设置详情", description = "根据 ID 获取平台设置详情")
    @RequirePermission(value = {"platform:setting:view"}, roles = {"admin"})
    @GetMapping("/settings/{id}")
    public ResponseEntity<ApiResponse<PlatformSettingResponse>> getSetting(
            @PathVariable Integer id,
            HttpSession session) {
        getCurrentUserId(session);
        PlatformSettingResponse setting = platformSettingService.getSettingById(id);
        return ResponseEntity.ok(ApiResponse.success(setting));
    }

    @Operation(summary = "创建平台设置", description = "创建新的平台设置")
    @RequirePermission(value = {"platform:setting:create"}, roles = {"admin"})
    @PostMapping("/settings")
    public ResponseEntity<ApiResponse<PlatformSettingResponse>> createSetting(
            @Valid @RequestBody PlatformSettingRequest request,
            HttpSession session) {
        Integer userId = getCurrentUserId(session);
        PlatformSettingResponse setting = platformSettingService.createSetting(request, userId);
        return ResponseEntity.ok(ApiResponse.success("创建成功", setting));
    }

    @Operation(summary = "更新平台设置", description = "根据 ID 更新平台设置")
    @RequirePermission(value = {"platform:setting:edit"}, roles = {"admin"})
    @PutMapping("/settings")
    public ResponseEntity<ApiResponse<PlatformSettingResponse>> updateSetting(
            @Valid @RequestBody PlatformSettingRequest request,
            HttpSession session) {
        Integer userId = getCurrentUserId(session);
        if (request.getSettingKey() == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error(400, "设置键不能为空"));
        }
        PlatformSettingResponse setting = platformSettingService.updateSetting(
                extractIdFromKey(request.getSettingKey()), request, userId);
        return ResponseEntity.ok(ApiResponse.success("更新成功", setting));
    }

    @Operation(summary = "删除平台设置", description = "根据 ID 删除平台设置")
    @RequirePermission(value = {"platform:setting:delete"}, roles = {"admin"})
    @DeleteMapping("/settings/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteSetting(
            @PathVariable Integer id,
            HttpSession session) {
        getCurrentUserId(session);
        platformSettingService.deleteSetting(id);
        return ResponseEntity.ok(ApiResponse.success("删除成功", null));
    }

    @Operation(summary = "获取定价规则列表", description = "获取所有定价规则")
    @RequirePermission(value = {"platform:pricing:view"}, roles = {"admin"})
    @GetMapping("/pricing-rules")
    public ResponseEntity<ApiResponse<List<PricingRuleResponse>>> getPricingRules(HttpSession session) {
        getCurrentUserId(session);
        List<PricingRuleResponse> rules = pricingRuleService.getAllRules();
        return ResponseEntity.ok(ApiResponse.success(rules));
    }

    @Operation(summary = "创建定价规则", description = "创建新的定价规则")
    @RequirePermission(value = {"platform:pricing:create"}, roles = {"admin"})
    @PostMapping("/pricing-rules")
    public ResponseEntity<ApiResponse<PricingRuleResponse>> createPricingRule(
            @Valid @RequestBody PricingRuleRequest request,
            HttpSession session) {
        Integer userId = getCurrentUserId(session);
        PricingRuleResponse rule = pricingRuleService.createRule(request, userId);
        return ResponseEntity.ok(ApiResponse.success("创建成功", rule));
    }

    @Operation(summary = "更新定价规则", description = "根据 ID 更新定价规则")
    @RequirePermission(value = {"platform:pricing:edit"}, roles = {"admin"})
    @PutMapping("/pricing-rules/{id}")
    public ResponseEntity<ApiResponse<PricingRuleResponse>> updatePricingRule(
            @PathVariable Integer id,
            @Valid @RequestBody PricingRuleRequest request,
            HttpSession session) {
        Integer userId = getCurrentUserId(session);
        PricingRuleResponse rule = pricingRuleService.updateRule(id, request, userId);
        return ResponseEntity.ok(ApiResponse.success("更新成功", rule));
    }

    @Operation(summary = "删除定价规则", description = "根据 ID 删除定价规则")
    @RequirePermission(value = {"platform:pricing:delete"}, roles = {"admin"})
    @DeleteMapping("/pricing-rules/{id}")
    public ResponseEntity<ApiResponse<Void>> deletePricingRule(
            @PathVariable Integer id,
            HttpSession session) {
        getCurrentUserId(session);
        pricingRuleService.deleteRule(id);
        return ResponseEntity.ok(ApiResponse.success("删除成功", null));
    }

    @Operation(summary = "批量更新定价规则状态", description = "批量更新定价规则的状态")
    @RequirePermission(value = {"platform:pricing:edit"}, roles = {"admin"})
    @PutMapping("/pricing-rules/batch/status")
    public ResponseEntity<ApiResponse<Integer>> batchUpdatePricingRuleStatus(
            @RequestBody BatchStatusUpdateRequest request,
            HttpSession session) {
        getCurrentUserId(session);
        int count = pricingRuleService.batchUpdateStatus(request.getIds(), request.getStatus());
        return ResponseEntity.ok(ApiResponse.success("更新成功", count));
    }

    @Operation(summary = "获取优惠规则列表", description = "获取所有优惠规则")
    @RequirePermission(value = {"platform:promotion:view"}, roles = {"admin"})
    @GetMapping("/promotion-rules")
    public ResponseEntity<ApiResponse<List<PromotionRuleResponse>>> getPromotionRules(HttpSession session) {
        getCurrentUserId(session);
        List<PromotionRuleResponse> rules = promotionRuleService.getAllRules();
        return ResponseEntity.ok(ApiResponse.success(rules));
    }

    @Operation(summary = "创建优惠规则", description = "创建新的优惠规则")
    @RequirePermission(value = {"platform:promotion:create"}, roles = {"admin"})
    @PostMapping("/promotion-rules")
    public ResponseEntity<ApiResponse<PromotionRuleResponse>> createPromotionRule(
            @Valid @RequestBody PromotionRuleRequest request,
            HttpSession session) {
        Integer userId = getCurrentUserId(session);
        PromotionRuleResponse rule = promotionRuleService.createRule(request, userId);
        return ResponseEntity.ok(ApiResponse.success("创建成功", rule));
    }

    @Operation(summary = "更新优惠规则", description = "根据 ID 更新优惠规则")
    @RequirePermission(value = {"platform:promotion:edit"}, roles = {"admin"})
    @PutMapping("/promotion-rules/{id}")
    public ResponseEntity<ApiResponse<PromotionRuleResponse>> updatePromotionRule(
            @PathVariable Integer id,
            @Valid @RequestBody PromotionRuleRequest request,
            HttpSession session) {
        Integer userId = getCurrentUserId(session);
        PromotionRuleResponse rule = promotionRuleService.updateRule(id, request, userId);
        return ResponseEntity.ok(ApiResponse.success("更新成功", rule));
    }

    @Operation(summary = "删除优惠规则", description = "根据 ID 删除优惠规则")
    @RequirePermission(value = {"platform:promotion:delete"}, roles = {"admin"})
    @DeleteMapping("/promotion-rules/{id}")
    public ResponseEntity<ApiResponse<Void>> deletePromotionRule(
            @PathVariable Integer id,
            HttpSession session) {
        getCurrentUserId(session);
        promotionRuleService.deleteRule(id);
        return ResponseEntity.ok(ApiResponse.success("删除成功", null));
    }

    @Operation(summary = "获取预约规则列表", description = "获取所有预约规则")
    @RequirePermission(value = {"platform:appointment:view"}, roles = {"admin"})
    @GetMapping("/appointment-rules")
    public ResponseEntity<ApiResponse<List<AppointmentRuleResponse>>> getAppointmentRules(HttpSession session) {
        getCurrentUserId(session);
        List<AppointmentRuleResponse> rules = appointmentRuleService.getAllRules();
        return ResponseEntity.ok(ApiResponse.success(rules));
    }

    @Operation(summary = "更新预约规则", description = "根据 ID 更新预约规则")
    @RequirePermission(value = {"platform:appointment:edit"}, roles = {"admin"})
    @PutMapping("/appointment-rules")
    public ResponseEntity<ApiResponse<AppointmentRuleResponse>> updateAppointmentRule(
            @RequestBody AppointmentRuleRequest request,
            HttpSession session) {
        Integer userId = getCurrentUserId(session);
        if (request.getRuleName() == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error(400, "规则名称不能为空"));
        }
        AppointmentRuleResponse rule = appointmentRuleService.updateRule(
                extractIdFromName(request.getRuleName()), request, userId);
        return ResponseEntity.ok(ApiResponse.success("更新成功", rule));
    }

    @Operation(summary = "获取交易规则列表", description = "获取所有交易规则")
    @RequirePermission(value = {"platform:transaction:view"}, roles = {"admin"})
    @GetMapping("/transaction-rules")
    public ResponseEntity<ApiResponse<List<TransactionRuleResponse>>> getTransactionRules(HttpSession session) {
        getCurrentUserId(session);
        List<TransactionRuleResponse> rules = transactionRuleService.getAllRules();
        return ResponseEntity.ok(ApiResponse.success(rules));
    }

    @Operation(summary = "更新交易规则", description = "根据 ID 更新交易规则")
    @RequirePermission(value = {"platform:transaction:edit"}, roles = {"admin"})
    @PutMapping("/transaction-rules")
    public ResponseEntity<ApiResponse<TransactionRuleResponse>> updateTransactionRule(
            @RequestBody TransactionRuleRequest request,
            HttpSession session) {
        Integer userId = getCurrentUserId(session);
        if (request.getRuleName() == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error(400, "规则名称不能为空"));
        }
        TransactionRuleResponse rule = transactionRuleService.updateRule(
                extractIdFromName(request.getRuleName()), request, userId);
        return ResponseEntity.ok(ApiResponse.success("更新成功", rule));
    }

    private Integer extractIdFromKey(String key) {
        try {
            return Integer.parseInt(key.split("_")[1]);
        } catch (Exception e) {
            return 1;
        }
    }

    private Integer extractIdFromName(String name) {
        try {
            String[] parts = name.split("_");
            if (parts.length > 1) {
                return Integer.parseInt(parts[parts.length - 1]);
            }
        } catch (Exception e) {
        }
        return 1;
    }
}
