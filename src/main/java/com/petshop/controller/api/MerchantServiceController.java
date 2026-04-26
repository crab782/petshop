package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.PetService;
import com.petshop.service.PetServiceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/merchant/services")
public class MerchantServiceController {

    @Autowired
    private PetServiceService petServiceService;

    /**
     * 批量更新服务状态（上架/下架）
     */
    @PutMapping("/batch/status")
    public ApiResponse<?> batchUpdateStatus(@RequestBody Map<String, Object> request, Authentication authentication) {
        List<Integer> ids = (List<Integer>) request.get("ids");
        String status = (String) request.get("status");
        
        if (ids == null || ids.isEmpty()) {
            return ApiResponse.error("请选择要操作的服务");
        }
        
        Integer merchantId = getMerchantId(authentication);
        int count = petServiceService.batchUpdateStatus(ids, status, merchantId);
        
        return ApiResponse.success("成功" + count + "个服务");
    }

    /**
     * 批量上架服务
     */
    @PutMapping("/batch/on-shelf")
    public ApiResponse<?> batchOnShelf(@RequestBody Map<String, Object> request, Authentication authentication) {
        List<Integer> ids = (List<Integer>) request.get("ids");
        
        if (ids == null || ids.isEmpty()) {
            return ApiResponse.error("请选择要上架的服务");
        }
        
        Integer merchantId = getMerchantId(authentication);
        int count = petServiceService.batchUpdateStatus(ids, "enabled", merchantId);
        
        return ApiResponse.success("成功上架" + count + "个服务");
    }

    /**
     * 批量下架服务
     */
    @PutMapping("/batch/off-shelf")
    public ApiResponse<?> batchOffShelf(@RequestBody Map<String, Object> request, Authentication authentication) {
        List<Integer> ids = (List<Integer>) request.get("ids");
        
        if (ids == null || ids.isEmpty()) {
            return ApiResponse.error("请选择要下架的服务");
        }
        
        Integer merchantId = getMerchantId(authentication);
        int count = petServiceService.batchUpdateStatus(ids, "disabled", merchantId);
        
        return ApiResponse.success("成功下架" + count + "个服务");
    }

    /**
     * 批量删除服务
     */
    @DeleteMapping("/batch")
    public ApiResponse<?> batchDelete(@RequestBody Map<String, Object> request, Authentication authentication) {
        List<Integer> ids = (List<Integer>) request.get("ids");
        
        if (ids == null || ids.isEmpty()) {
            return ApiResponse.error("请选择要删除的服务");
        }
        
        Integer merchantId = getMerchantId(authentication);
        int count = 0;
        
        for (Integer id : ids) {
            PetService service = petServiceService.findById(id);
            if (service != null && service.getMerchantId().equals(merchantId)) {
                petServiceService.delete(id);
                count++;
            }
        }
        
        return ApiResponse.success("成功删除" + count + "个服务");
    }

    /**
     * 更新服务定价策略
     */
    @PutMapping("/{id}/pricing")
    public ApiResponse<?> updatePricing(@PathVariable Integer id, 
                                       @RequestBody Map<String, Object> pricing,
                                       Authentication authentication) {
        Integer merchantId = getMerchantId(authentication);
        PetService service = petServiceService.findById(id);
        
        if (service == null) {
            return ApiResponse.error("服务不存在");
        }
        
        if (!service.getMerchantId().equals(merchantId)) {
            return ApiResponse.error("无权操作此服务");
        }
        
        // 更新基础价格
        if (pricing.containsKey("basePrice")) {
            Object basePriceObj = pricing.get("basePrice");
            if (basePriceObj != null) {
                service.setBasePrice(new BigDecimal(basePriceObj.toString()));
            }
        }
        
        // 更新会员价格
        if (pricing.containsKey("memberPrice")) {
            Object memberPriceObj = pricing.get("memberPrice");
            if (memberPriceObj != null) {
                service.setMemberPrice(new BigDecimal(memberPriceObj.toString()));
            }
        }
        
        // 更新时段价格（JSON 字符串存储）
        if (pricing.containsKey("timePeriodPrices")) {
            Object timePeriodPrices = pricing.get("timePeriodPrices");
            if (timePeriodPrices != null) {
                service.setTimePeriodPrices(timePeriodPrices.toString());
            }
        }
        
        // 如果没有指定价格，使用基础价格作为默认价格
        if (service.getBasePrice() != null && service.getPrice() == null) {
            service.setPrice(service.getBasePrice());
        }
        
        petServiceService.update(service);
        
        return ApiResponse.success("定价策略更新成功", service);
    }

    /**
     * 更新服务预约规则
     */
    @PutMapping("/{id}/booking-rules")
    public ApiResponse<?> updateBookingRules(@PathVariable Integer id,
                                            @RequestBody Map<String, Object> rules,
                                            Authentication authentication) {
        Integer merchantId = getMerchantId(authentication);
        PetService service = petServiceService.findById(id);
        
        if (service == null) {
            return ApiResponse.error("服务不存在");
        }
        
        if (!service.getMerchantId().equals(merchantId)) {
            return ApiResponse.error("无权操作此服务");
        }
        
        // 更新提前预约时间
        if (rules.containsKey("advanceBookingHours")) {
            Object advanceHours = rules.get("advanceBookingHours");
            if (advanceHours != null) {
                service.setAdvanceBookingHours(Integer.parseInt(advanceHours.toString()));
            }
        }
        
        // 更新取消政策
        if (rules.containsKey("cancellationPolicy")) {
            service.setCancellationPolicy((String) rules.get("cancellationPolicy"));
        }
        
        // 更新取消费率
        if (rules.containsKey("cancellationFeeRate")) {
            Object feeRate = rules.get("cancellationFeeRate");
            if (feeRate != null) {
                service.setCancellationFeeRate(new BigDecimal(feeRate.toString()));
            }
        }
        
        // 更新预约规则（JSON 字符串存储）
        if (rules.containsKey("bookingRules")) {
            Object bookingRules = rules.get("bookingRules");
            if (bookingRules != null) {
                service.setBookingRules(bookingRules.toString());
            }
        }
        
        petServiceService.update(service);
        
        return ApiResponse.success("预约规则更新成功", service);
    }

    /**
     * 获取商家 ID（从认证信息中）
     */
    private Integer getMerchantId(Authentication authentication) {
        // TODO: 从 JWT token 或 session 中获取商家 ID
        // 这里暂时返回一个默认值，实际项目中需要从认证信息中获取
        return 1;
    }
}
