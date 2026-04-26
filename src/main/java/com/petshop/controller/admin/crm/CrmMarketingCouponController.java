package com.petshop.controller.admin.crm;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.Admin;
import com.petshop.entity.CrmCoupon;
import com.petshop.entity.CrmCouponInstance;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.UnauthorizedException;
import com.petshop.mapper.AdminMapper;
import com.petshop.service.CrmMarketingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.*;

@Tag(name = "平台端 - 优惠券管理", description = "平台端优惠券管理相关接口")
@RestController
@RequestMapping("/api/admin/crm/marketing/coupons")
public class CrmMarketingCouponController {

    @Autowired
    private CrmMarketingService crmMarketingService;

    @Autowired
    private AdminMapper adminMapper;

    private Admin getCurrentAdmin() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())) {
            throw new UnauthorizedException("未授权访问，请先登录");
        }
        String username;
        if (authentication.getPrincipal() instanceof UserDetails) {
            username = ((UserDetails) authentication.getPrincipal()).getUsername();
        } else {
            username = authentication.getPrincipal().toString();
        }
        Admin admin = adminMapper.selectOne(new LambdaQueryWrapper<Admin>().eq(Admin::getUsername, username));
        if (admin == null) {
            throw new UnauthorizedException("管理员不存在");
        }
        return admin;
    }

    @Operation(summary = "获取优惠券列表", description = "获取所有优惠券列表，支持分页、搜索和筛选")
    @GetMapping
    public ResponseEntity<ApiResponse<Page<CrmCoupon>>> getCoupons(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") long current,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") long size,
            @Parameter(description = "排序字段", example = "createdAt") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "排序方向", example = "desc") @RequestParam(defaultValue = "desc") String sortDir,
            @Parameter(description = "优惠券名称关键字") @RequestParam(required = false) String keyword,
            @Parameter(description = "优惠券类型") @RequestParam(required = false) String couponType,
            @Parameter(description = "优惠券状态") @RequestParam(required = false) String status) {
        
        getCurrentAdmin();
        
        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of((int) current - 1, (int) size, sort);
        
        org.springframework.data.domain.Page<CrmCoupon> page = crmMarketingService.searchCoupons(
                keyword, couponType, status, pageable);
        
        Page<CrmCoupon> mpPage = new Page<>(current, size, page.getTotalElements());
        mpPage.setRecords(page.getContent());
        
        return ResponseEntity.ok(ApiResponse.success(mpPage));
    }

    @Operation(summary = "获取优惠券详情", description = "根据优惠券 ID 获取详细信息")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<CrmCoupon>> getCoupon(
            @Parameter(description = "优惠券 ID", example = "1") @PathVariable Integer id) {
        getCurrentAdmin();
        
        CrmCoupon coupon = crmMarketingService.getCouponById(id);
        if (coupon == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, "优惠券不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(coupon));
    }

    @Operation(summary = "创建优惠券", description = "添加新的优惠券")
    @PostMapping
    @Transactional
    public ResponseEntity<ApiResponse<CrmCoupon>> createCoupon(
            @Parameter(description = "优惠券信息") @Valid @RequestBody CrmCoupon coupon) {
        Admin admin = getCurrentAdmin();
        
        try {
            coupon.setCreatedBy(admin.getId());
            if (coupon.getStatus() == null) {
                coupon.setStatus("active");
            }
            CrmCoupon createdCoupon = crmMarketingService.createCoupon(coupon);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("优惠券创建成功", createdCoupon));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "创建优惠券失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "更新优惠券", description = "更新优惠券信息")
    @PutMapping("/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<CrmCoupon>> updateCoupon(
            @Parameter(description = "优惠券 ID", example = "1") @PathVariable Integer id,
            @Parameter(description = "优惠券信息") @Valid @RequestBody CrmCoupon coupon) {
        getCurrentAdmin();
        
        try {
            coupon.setId(id);
            CrmCoupon updatedCoupon = crmMarketingService.updateCoupon(coupon);
            if (updatedCoupon == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "优惠券不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success("优惠券更新成功", updatedCoupon));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新优惠券失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "删除优惠券", description = "删除指定的优惠券")
    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<Void>> deleteCoupon(
            @Parameter(description = "优惠券 ID", example = "1") @PathVariable Integer id) {
        getCurrentAdmin();
        
        try {
            crmMarketingService.deleteCoupon(id);
            return ResponseEntity.ok(ApiResponse.success("优惠券删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "删除优惠券失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "批量删除优惠券", description = "批量删除指定的优惠券")
    @DeleteMapping("/batch")
    @Transactional
    public ResponseEntity<ApiResponse<Void>> batchDeleteCoupons(
            @Parameter(description = "优惠券 ID 列表", example = "[1,2,3]") @RequestBody List<Integer> ids) {
        getCurrentAdmin();
        
        try {
            if (ids == null || ids.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "优惠券 ID 列表不能为空"));
            }
            crmMarketingService.batchDeleteCoupons(ids);
            return ResponseEntity.ok(ApiResponse.success("批量删除优惠券成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "批量删除优惠券失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "启用优惠券", description = "启用指定的优惠券")
    @PostMapping("/{id}/enable")
    @Transactional
    public ResponseEntity<ApiResponse<CrmCoupon>> enableCoupon(
            @Parameter(description = "优惠券 ID", example = "1") @PathVariable Integer id) {
        getCurrentAdmin();
        
        try {
            CrmCoupon coupon = crmMarketingService.enableCoupon(id);
            return ResponseEntity.ok(ApiResponse.success("优惠券已启用", coupon));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "启用优惠券失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "禁用优惠券", description = "禁用指定的优惠券")
    @PostMapping("/{id}/disable")
    @Transactional
    public ResponseEntity<ApiResponse<CrmCoupon>> disableCoupon(
            @Parameter(description = "优惠券 ID", example = "1") @PathVariable Integer id) {
        getCurrentAdmin();
        
        try {
            CrmCoupon coupon = crmMarketingService.disableCoupon(id);
            return ResponseEntity.ok(ApiResponse.success("优惠券已禁用", coupon));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "禁用优惠券失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "发放优惠券", description = "向用户发放优惠券")
    @PostMapping("/issue")
    @Transactional
    public ResponseEntity<ApiResponse<CrmCouponInstance>> issueCoupon(
            @Parameter(description = "发放信息") @RequestBody Map<String, Integer> request) {
        getCurrentAdmin();
        
        try {
            Integer couponId = request.get("couponId");
            Integer userId = request.get("userId");
            
            if (couponId == null || userId == null) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "优惠券 ID 和用户 ID 不能为空"));
            }
            
            CrmCouponInstance instance = crmMarketingService.issueCouponToUser(couponId, userId);
            return ResponseEntity.ok(ApiResponse.success("优惠券发放成功", instance));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "发放优惠券失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "批量发放优惠券", description = "批量向多个用户发放优惠券")
    @PostMapping("/batch-issue")
    @Transactional
    public ResponseEntity<ApiResponse<Map<String, Object>>> batchIssueCoupon(
            @Parameter(description = "批量发放信息") @RequestBody Map<String, Object> request) {
        getCurrentAdmin();
        
        try {
            Integer couponId = (Integer) request.get("couponId");
            @SuppressWarnings("unchecked")
            List<Integer> userIds = (List<Integer>) request.get("userIds");
            
            if (couponId == null) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "优惠券 ID 不能为空"));
            }
            
            if (userIds == null || userIds.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "用户 ID 列表不能为空"));
            }
            
            crmMarketingService.issueCouponToUsers(couponId, userIds);
            
            Map<String, Object> result = new HashMap<>();
            result.put("couponId", couponId);
            result.put("issuedCount", userIds.size());
            
            return ResponseEntity.ok(ApiResponse.success("批量发放优惠券成功", result));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "批量发放优惠券失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取优惠券统计", description = "获取优惠券的统计数据")
    @GetMapping("/statistics")
    public ResponseEntity<ApiResponse<Object>> getCouponStatistics(
            @Parameter(description = "优惠券 ID", example = "1") @RequestParam(required = false) Integer couponId) {
        getCurrentAdmin();
        
        try {
            if (couponId != null) {
                Map<String, Object> statistics = crmMarketingService.getCouponStatistics(couponId);
                return ResponseEntity.ok(ApiResponse.success(statistics));
            } else {
                Map<String, Object> overview = crmMarketingService.getMarketingOverview();
                return ResponseEntity.ok(ApiResponse.success(overview));
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取优惠券统计失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取优惠券领取记录", description = "获取优惠券的领取记录")
    @GetMapping("/{id}/instances")
    public ResponseEntity<ApiResponse<List<CrmCouponInstance>>> getCouponInstances(
            @Parameter(description = "优惠券 ID", example = "1") @PathVariable Integer id) {
        getCurrentAdmin();
        
        try {
            List<CrmCouponInstance> instances = crmMarketingService.getCouponInstances(id);
            return ResponseEntity.ok(ApiResponse.success(instances));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取优惠券领取记录失败：" + e.getMessage()));
        }
    }
}
