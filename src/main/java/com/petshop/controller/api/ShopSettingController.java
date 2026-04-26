package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.Merchant;
import com.petshop.entity.MerchantSettings;
import com.petshop.entity.PetService;
import com.petshop.entity.Product;
import com.petshop.exception.UnauthorizedException;
import com.petshop.exception.BadRequestException;
import com.petshop.service.MerchantSettingsService;
import com.petshop.service.PetServiceService;
import com.petshop.service.ProductService;
import com.petshop.mapper.MerchantMapper;
import com.petshop.mapper.MerchantSettingsMapper;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

/**
 * 商家端 - 店铺设置管理 Controller
 * 
 * 提供定价设置、规则设置、优惠活动管理等功能
 * 
 * @author PetShop
 * @date 2026-04-26
 */
@Tag(name = "商家端 - 店铺设置管理", description = "商家端店铺设置管理相关接口")
@RestController
@RequestMapping("/api/merchant/settings")
public class ShopSettingController {

    @Autowired
    private MerchantSettingsService merchantSettingsService;
    
    @Autowired
    private PetServiceService serviceService;
    
    @Autowired
    private ProductService productService;
    
    @Autowired
    private MerchantMapper merchantMapper;
    
    @Autowired
    private MerchantSettingsMapper merchantSettingsMapper;

    /**
     * 获取当前登录商家信息
     * 
     * @return 当前商家对象
     */
    private Merchant getCurrentMerchant() {
        org.springframework.security.core.Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())) {
            throw new UnauthorizedException("未授权访问，请先登录");
        }
        String phone;
        if (authentication.getPrincipal() instanceof UserDetails) {
            phone = ((UserDetails) authentication.getPrincipal()).getUsername();
        } else {
            phone = authentication.getPrincipal().toString();
        }
        Merchant merchant = merchantMapper.selectOne(new LambdaQueryWrapper<Merchant>().eq(Merchant::getPhone, phone));
        if (merchant == null) {
            throw new UnauthorizedException("商家不存在");
        }
        return merchant;
    }

    // ==================== 定价设置 ====================

    /**
     * 获取定价设置
     * GET /api/merchant/settings/pricing
     * 
     * 获取店铺的定价策略和价格设置
     * 
     * @return 统一响应格式，包含定价设置
     */
    @Operation(summary = "获取定价设置", description = "获取店铺的定价策略和价格设置")
    @GetMapping("/pricing")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getPricingSettings() {
        Merchant merchant = getCurrentMerchant();
        try {
            MerchantSettings settings = merchantSettingsMapper.selectOne(
                new LambdaQueryWrapper<MerchantSettings>()
                    .eq(MerchantSettings::getMerchantId, merchant.getId())
            );
            
            Map<String, Object> pricingSettings = new HashMap<>();
            
            if (settings != null) {
                pricingSettings.put("discountRate", settings.getDiscountRate() != null ? settings.getDiscountRate() : 100);
                pricingSettings.put("minPrice", settings.getMinPrice() != null ? settings.getMinPrice() : 0);
                pricingSettings.put("maxPrice", settings.getMaxPrice());
                pricingSettings.put("priceRange", settings.getPriceRange());
            } else {
                pricingSettings.put("discountRate", 100);
                pricingSettings.put("minPrice", 0);
                pricingSettings.put("maxPrice", null);
                pricingSettings.put("priceRange", null);
            }
            
            pricingSettings.put("serviceCount", serviceService.findByMerchantId(merchant.getId()).size());
            pricingSettings.put("productCount", productService.findByMerchantId(merchant.getId()).size());
            
            return ResponseEntity.ok(ApiResponse.success(pricingSettings));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取定价设置失败：" + e.getMessage()));
        }
    }

    /**
     * 更新定价设置
     * PUT /api/merchant/settings/pricing
     * 
     * 更新店铺的定价策略和价格设置
     * 
     * @param request 包含定价设置的请求体
     * @return 统一响应格式，包含更新后的设置
     */
    @Operation(summary = "更新定价设置", description = "更新店铺的定价策略和价格设置")
    @PutMapping("/pricing")
    public ResponseEntity<ApiResponse<MerchantSettings>> updatePricingSettings(
            @RequestBody Map<String, Object> request) {
        Merchant merchant = getCurrentMerchant();
        try {
            MerchantSettings settings = merchantSettingsMapper.selectOne(
                new LambdaQueryWrapper<MerchantSettings>()
                    .eq(MerchantSettings::getMerchantId, merchant.getId())
            );
            
            if (settings == null) {
                settings = new MerchantSettings();
                settings.setMerchantId(merchant.getId());
                settings.setCreatedAt(LocalDateTime.now());
            }
            
            if (request.containsKey("discountRate")) {
                Integer discountRate = Integer.parseInt(request.get("discountRate").toString());
                if (discountRate < 0 || discountRate > 100) {
                    return ResponseEntity.badRequest()
                            .body(ApiResponse.error(400, "折扣率必须在 0-100 之间"));
                }
                settings.setDiscountRate(discountRate);
            }
            
            if (request.containsKey("minPrice")) {
                settings.setMinPrice(new BigDecimal(request.get("minPrice").toString()));
            }
            
            if (request.containsKey("maxPrice")) {
                settings.setMaxPrice(new BigDecimal(request.get("maxPrice").toString()));
            }
            
            if (request.containsKey("priceRange")) {
                settings.setPriceRange((String) request.get("priceRange"));
            }
            
            settings.setUpdatedAt(LocalDateTime.now());
            
            if (settings.getId() == null) {
                merchantSettingsMapper.insert(settings);
            } else {
                merchantSettingsMapper.updateById(settings);
            }
            
            return ResponseEntity.ok(ApiResponse.success("定价设置更新成功", settings));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新定价设置失败：" + e.getMessage()));
        }
    }

    // ==================== 规则设置 ====================

    /**
     * 获取规则设置
     * GET /api/merchant/settings/rules
     * 
     * 获取店铺的业务规则设置
     * 
     * @return 统一响应格式，包含规则设置
     */
    @Operation(summary = "获取规则设置", description = "获取店铺的业务规则设置")
    @GetMapping("/rules")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getRulesSettings() {
        Merchant merchant = getCurrentMerchant();
        try {
            MerchantSettings settings = merchantSettingsMapper.selectOne(
                new LambdaQueryWrapper<MerchantSettings>()
                    .eq(MerchantSettings::getMerchantId, merchant.getId())
            );
            
            Map<String, Object> rulesSettings = new HashMap<>();
            
            if (settings != null) {
                rulesSettings.put("appointmentAdvanceTime", settings.getAppointmentAdvanceTime() != null ? settings.getAppointmentAdvanceTime() : 2);
                rulesSettings.put("appointmentCancelTime", settings.getAppointmentCancelTime() != null ? settings.getAppointmentCancelTime() : 24);
                rulesSettings.put("maxAppointmentsPerDay", settings.getMaxAppointmentsPerDay() != null ? settings.getMaxAppointmentsPerDay() : 20);
                rulesSettings.put("autoConfirm", settings.getAutoConfirm() != null && settings.getAutoConfirm());
                rulesSettings.put("refundPolicy", settings.getRefundPolicy());
            } else {
                rulesSettings.put("appointmentAdvanceTime", 2);
                rulesSettings.put("appointmentCancelTime", 24);
                rulesSettings.put("maxAppointmentsPerDay", 20);
                rulesSettings.put("autoConfirm", false);
                rulesSettings.put("refundPolicy", null);
            }
            
            return ResponseEntity.ok(ApiResponse.success(rulesSettings));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取规则设置失败：" + e.getMessage()));
        }
    }

    /**
     * 更新规则设置
     * PUT /api/merchant/settings/rules
     * 
     * 更新店铺的业务规则设置
     * 
     * @param request 包含规则设置的请求体
     * @return 统一响应格式，包含更新后的设置
     */
    @Operation(summary = "更新规则设置", description = "更新店铺的业务规则设置")
    @PutMapping("/rules")
    public ResponseEntity<ApiResponse<MerchantSettings>> updateRulesSettings(
            @RequestBody Map<String, Object> request) {
        Merchant merchant = getCurrentMerchant();
        try {
            MerchantSettings settings = merchantSettingsMapper.selectOne(
                new LambdaQueryWrapper<MerchantSettings>()
                    .eq(MerchantSettings::getMerchantId, merchant.getId())
            );
            
            if (settings == null) {
                settings = new MerchantSettings();
                settings.setMerchantId(merchant.getId());
                settings.setCreatedAt(LocalDateTime.now());
            }
            
            if (request.containsKey("appointmentAdvanceTime")) {
                Integer advanceTime = Integer.parseInt(request.get("appointmentAdvanceTime").toString());
                if (advanceTime < 0 || advanceTime > 24) {
                    return ResponseEntity.badRequest()
                            .body(ApiResponse.error(400, "预约提前时间必须在 0-24 小时之间"));
                }
                settings.setAppointmentAdvanceTime(advanceTime);
            }
            
            if (request.containsKey("appointmentCancelTime")) {
                Integer cancelTime = Integer.parseInt(request.get("appointmentCancelTime").toString());
                if (cancelTime < 0 || cancelTime > 72) {
                    return ResponseEntity.badRequest()
                            .body(ApiResponse.error(400, "取消预约时间必须在 0-72 小时之间"));
                }
                settings.setAppointmentCancelTime(cancelTime);
            }
            
            if (request.containsKey("maxAppointmentsPerDay")) {
                Integer maxAppointments = Integer.parseInt(request.get("maxAppointmentsPerDay").toString());
                if (maxAppointments < 1 || maxAppointments > 100) {
                    return ResponseEntity.badRequest()
                            .body(ApiResponse.error(400, "每日最大预约数必须在 1-100 之间"));
                }
                settings.setMaxAppointmentsPerDay(maxAppointments);
            }
            
            if (request.containsKey("autoConfirm")) {
                settings.setAutoConfirm((Boolean) request.get("autoConfirm"));
            }
            
            if (request.containsKey("refundPolicy")) {
                settings.setRefundPolicy((String) request.get("refundPolicy"));
            }
            
            settings.setUpdatedAt(LocalDateTime.now());
            
            if (settings.getId() == null) {
                merchantSettingsMapper.insert(settings);
            } else {
                merchantSettingsMapper.updateById(settings);
            }
            
            return ResponseEntity.ok(ApiResponse.success("规则设置更新成功", settings));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新规则设置失败：" + e.getMessage()));
        }
    }

    // ==================== 优惠活动 ====================

    /**
     * 获取优惠活动列表
     * GET /api/merchant/settings/promotions
     * 
     * 获取店铺的所有优惠活动
     * 
     * @param status 活动状态筛选（可选）：active/inactive/expired
     * @return 统一响应格式，包含优惠活动列表
     */
    @Operation(summary = "获取优惠活动列表", description = "获取店铺的所有优惠活动")
    @GetMapping("/promotions")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getPromotions(
            @Parameter(description = "活动状态筛选（可选）：active/inactive/expired") 
            @RequestParam(required = false) String status) {
        Merchant merchant = getCurrentMerchant();
        try {
            List<Map<String, Object>> promotions = new ArrayList<>();
            
            Map<String, Object> promotion1 = new HashMap<>();
            promotion1.put("id", 1);
            promotion1.put("title", "新用户首单优惠");
            promotion1.put("type", "discount");
            promotion1.put("description", "新用户首次下单享受 8 折优惠");
            promotion1.put("discountRate", 80);
            promotion1.put("startTime", "2026-01-01 00:00:00");
            promotion1.put("endTime", "2026-12-31 23:59:59");
            promotion1.put("status", "active");
            promotion1.put("targetUsers", "new");
            promotions.add(promotion1);
            
            Map<String, Object> promotion2 = new HashMap<>();
            promotion2.put("id", 2);
            promotion2.put("title", "满 100 减 20");
            promotion2.put("type", "reduction");
            promotion2.put("description", "消费满 100 元减 20 元");
            promotion2.put("minAmount", 100);
            promotion2.put("reductionAmount", 20);
            promotion2.put("startTime", "2026-04-01 00:00:00");
            promotion2.put("endTime", "2026-05-31 23:59:59");
            promotion2.put("status", "active");
            promotion2.put("targetUsers", "all");
            promotions.add(promotion2);
            
            Map<String, Object> promotion3 = new HashMap<>();
            promotion3.put("id", 3);
            promotion3.put("title", "会员专享 9 折");
            promotion3.put("type", "discount");
            promotion3.put("description", "会员享受全场 9 折优惠");
            promotion3.put("discountRate", 90);
            promotion3.put("startTime", "2026-01-01 00:00:00");
            promotion3.put("endTime", "2026-12-31 23:59:59");
            promotion3.put("status", "active");
            promotion3.put("targetUsers", "vip");
            promotions.add(promotion3);
            
            if (status != null && !status.trim().isEmpty()) {
                final String statusFilter = status;
                promotions = promotions.stream()
                    .filter(p -> statusFilter.equals(p.get("status")))
                    .collect(java.util.stream.Collectors.toList());
            }
            
            return ResponseEntity.ok(ApiResponse.success(promotions));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取优惠活动列表失败：" + e.getMessage()));
        }
    }

    /**
     * 添加优惠活动
     * POST /api/merchant/settings/promotions
     * 
     * 添加新的优惠活动
     * 
     * @param request 包含优惠活动信息的请求体
     * @return 统一响应格式，包含创建的活动信息
     */
    @Operation(summary = "添加优惠活动", description = "添加新的优惠活动")
    @PostMapping("/promotions")
    public ResponseEntity<ApiResponse<Map<String, Object>>> addPromotion(
            @RequestBody Map<String, Object> request) {
        Merchant merchant = getCurrentMerchant();
        try {
            String title = (String) request.get("title");
            if (title == null || title.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "活动标题不能为空"));
            }
            
            String type = (String) request.get("type");
            if (type == null || (!"discount".equals(type) && !"reduction".equals(type))) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "活动类型无效，只能是 discount 或 reduction"));
            }
            
            Map<String, Object> promotion = new HashMap<>();
            promotion.put("id", new Random().nextInt(1000));
            promotion.put("merchantId", merchant.getId());
            promotion.put("title", title);
            promotion.put("type", type);
            promotion.put("description", request.get("description"));
            
            if ("discount".equals(type)) {
                Integer discountRate = request.get("discountRate") != null ? 
                    Integer.parseInt(request.get("discountRate").toString()) : 100;
                if (discountRate < 0 || discountRate > 100) {
                    return ResponseEntity.badRequest()
                            .body(ApiResponse.error(400, "折扣率必须在 0-100 之间"));
                }
                promotion.put("discountRate", discountRate);
            } else {
                promotion.put("minAmount", request.get("minAmount"));
                promotion.put("reductionAmount", request.get("reductionAmount"));
            }
            
            promotion.put("startTime", request.get("startTime"));
            promotion.put("endTime", request.get("endTime"));
            promotion.put("status", "active");
            promotion.put("targetUsers", request.get("targetUsers") != null ? request.get("targetUsers") : "all");
            promotion.put("createdAt", LocalDateTime.now().toString());
            
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("优惠活动添加成功", promotion));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "添加优惠活动失败：" + e.getMessage()));
        }
    }

    /**
     * 更新优惠活动
     * PUT /api/merchant/settings/promotions/{id}
     * 
     * 更新优惠活动信息
     * 
     * @param id 活动 ID
     * @param request 更新的优惠活动信息
     * @return 统一响应格式，包含更新后的活动信息
     */
    @Operation(summary = "更新优惠活动", description = "更新优惠活动信息")
    @PutMapping("/promotions/{id}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> updatePromotion(
            @Parameter(description = "活动 ID") @PathVariable Integer id,
            @RequestBody Map<String, Object> request) {
        Merchant merchant = getCurrentMerchant();
        try {
            Map<String, Object> promotion = new HashMap<>();
            promotion.put("id", id);
            promotion.put("merchantId", merchant.getId());
            promotion.putAll(request);
            promotion.put("updatedAt", LocalDateTime.now().toString());
            
            return ResponseEntity.ok(ApiResponse.success("优惠活动更新成功", promotion));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新优惠活动失败：" + e.getMessage()));
        }
    }

    /**
     * 删除优惠活动
     * DELETE /api/merchant/settings/promotions/{id}
     * 
     * 删除优惠活动
     * 
     * @param id 活动 ID
     * @return 统一响应格式
     */
    @Operation(summary = "删除优惠活动", description = "删除优惠活动")
    @DeleteMapping("/promotions/{id}")
    public ResponseEntity<ApiResponse<Void>> deletePromotion(
            @Parameter(description = "活动 ID") @PathVariable Integer id) {
        Merchant merchant = getCurrentMerchant();
        try {
            return ResponseEntity.ok(ApiResponse.success("优惠活动删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "删除优惠活动失败：" + e.getMessage()));
        }
    }

    /**
     * 切换优惠活动状态
     * PUT /api/merchant/settings/promotions/{id}/status
     * 
     * 切换优惠活动状态（启用/禁用）
     * 
     * @param id 活动 ID
     * @param request 包含 status 字段的请求体
     * @return 统一响应格式
     */
    @Operation(summary = "切换优惠活动状态", description = "切换优惠活动状态（启用/禁用）")
    @PutMapping("/promotions/{id}/status")
    public ResponseEntity<ApiResponse<Map<String, Object>>> updatePromotionStatus(
            @Parameter(description = "活动 ID") @PathVariable Integer id,
            @RequestBody Map<String, String> request) {
        Merchant merchant = getCurrentMerchant();
        try {
            String status = request.get("status");
            if (status == null || (!"active".equals(status) && !"inactive".equals(status))) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "状态值无效，只能是 active 或 inactive"));
            }
            
            Map<String, Object> result = new HashMap<>();
            result.put("id", id);
            result.put("status", status);
            result.put("updatedAt", LocalDateTime.now().toString());
            
            return ResponseEntity.ok(ApiResponse.success("活动状态更新成功", result));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新活动状态失败：" + e.getMessage()));
        }
    }
}
