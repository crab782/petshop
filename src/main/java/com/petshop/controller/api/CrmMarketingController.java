package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.CampaignDTO;
import com.petshop.dto.CouponDTO;
import com.petshop.entity.Merchant;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.UnauthorizedException;
import com.petshop.service.CrmMarketingService;
import com.petshop.mapper.MerchantMapper;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Tag(name = "商家 - 营销管理", description = "商家营销活动管理相关接口")
@RestController
@RequestMapping("/api/merchant/crm")
@Validated
public class CrmMarketingController {

    @Autowired
    private CrmMarketingService crmMarketingService;

    @Autowired
    private MerchantMapper merchantMapper;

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

    @Operation(summary = "获取活动列表", description = "获取商家营销活动列表，支持分页和筛选")
    @GetMapping("/marketing/campaigns")
    public ResponseEntity<ApiResponse<Page<CampaignDTO>>> getCampaigns(
            @Parameter(description = "页码", example = "0") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "排序字段", example = "createdAt") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "排序方向", example = "desc") @RequestParam(defaultValue = "desc") String sortDir,
            @Parameter(description = "活动名称关键字") @RequestParam(required = false) String keyword,
            @Parameter(description = "活动状态") @RequestParam(required = false) String status,
            @Parameter(description = "开始日期", example = "2024-01-01") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "结束日期", example = "2024-12-31") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        Merchant merchant = getCurrentMerchant();
        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<CampaignDTO> campaignPage = crmMarketingService.getCampaigns(
                merchant.getId(), keyword, status, startDate, endDate, pageable);
        return ResponseEntity.ok(ApiResponse.success(campaignPage));
    }

    @Operation(summary = "获取活动详情", description = "根据活动 ID 获取详细信息")
    @GetMapping("/marketing/campaigns/{id}")
    public ResponseEntity<ApiResponse<CampaignDTO>> getCampaign(
            @Parameter(description = "活动 ID", example = "1") @PathVariable Integer id) {
        Merchant merchant = getCurrentMerchant();
        CampaignDTO campaign = crmMarketingService.getCampaignById(id, merchant.getId());
        if (campaign == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, "活动不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(campaign));
    }

    @Operation(summary = "创建活动", description = "添加新的营销活动")
    @PostMapping("/marketing/campaigns")
    public ResponseEntity<ApiResponse<CampaignDTO>> createCampaign(
            @Parameter(description = "活动信息") @Valid @RequestBody CampaignDTO campaignDTO) {
        Merchant merchant = getCurrentMerchant();
        try {
            CampaignDTO createdCampaign = crmMarketingService.createCampaign(campaignDTO, merchant.getId());
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("活动创建成功", createdCampaign));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "创建活动失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "更新活动", description = "更新营销活动信息")
    @PutMapping("/marketing/campaigns/{id}")
    public ResponseEntity<ApiResponse<CampaignDTO>> updateCampaign(
            @Parameter(description = "活动 ID", example = "1") @PathVariable Integer id,
            @Parameter(description = "活动信息") @Valid @RequestBody CampaignDTO campaignDTO) {
        Merchant merchant = getCurrentMerchant();
        try {
            CampaignDTO updatedCampaign = crmMarketingService.updateCampaign(id, campaignDTO, merchant.getId());
            if (updatedCampaign == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "活动不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success("活动更新成功", updatedCampaign));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新活动失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "删除活动", description = "删除指定的营销活动")
    @DeleteMapping("/marketing/campaigns/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteCampaign(
            @Parameter(description = "活动 ID", example = "1") @PathVariable Integer id) {
        Merchant merchant = getCurrentMerchant();
        try {
            boolean deleted = crmMarketingService.deleteCampaign(id, merchant.getId());
            if (!deleted) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "活动不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success("活动删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "删除活动失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取优惠券列表", description = "获取商家优惠券列表，支持分页和筛选")
    @GetMapping("/marketing/coupons")
    public ResponseEntity<ApiResponse<Page<CouponDTO>>> getCoupons(
            @Parameter(description = "页码", example = "0") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "排序字段", example = "createdAt") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "排序方向", example = "desc") @RequestParam(defaultValue = "desc") String sortDir,
            @Parameter(description = "优惠券名称关键字") @RequestParam(required = false) String keyword,
            @Parameter(description = "优惠券状态") @RequestParam(required = false) String status) {
        Merchant merchant = getCurrentMerchant();
        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<CouponDTO> couponPage = crmMarketingService.getCoupons(
                merchant.getId(), keyword, status, pageable);
        return ResponseEntity.ok(ApiResponse.success(couponPage));
    }

    @Operation(summary = "获取优惠券详情", description = "根据优惠券 ID 获取详细信息")
    @GetMapping("/marketing/coupons/{id}")
    public ResponseEntity<ApiResponse<CouponDTO>> getCoupon(
            @Parameter(description = "优惠券 ID", example = "1") @PathVariable Integer id) {
        Merchant merchant = getCurrentMerchant();
        CouponDTO coupon = crmMarketingService.getCouponById(id, merchant.getId());
        if (coupon == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, "优惠券不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(coupon));
    }

    @Operation(summary = "创建优惠券", description = "添加新的优惠券")
    @PostMapping("/marketing/coupons")
    public ResponseEntity<ApiResponse<CouponDTO>> createCoupon(
            @Parameter(description = "优惠券信息") @Valid @RequestBody CouponDTO couponDTO) {
        Merchant merchant = getCurrentMerchant();
        try {
            CouponDTO createdCoupon = crmMarketingService.createCoupon(couponDTO, merchant.getId());
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("优惠券创建成功", createdCoupon));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "创建优惠券失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "更新优惠券", description = "更新优惠券信息")
    @PutMapping("/marketing/coupons/{id}")
    public ResponseEntity<ApiResponse<CouponDTO>> updateCoupon(
            @Parameter(description = "优惠券 ID", example = "1") @PathVariable Integer id,
            @Parameter(description = "优惠券信息") @Valid @RequestBody CouponDTO couponDTO) {
        Merchant merchant = getCurrentMerchant();
        try {
            CouponDTO updatedCoupon = crmMarketingService.updateCoupon(id, couponDTO, merchant.getId());
            if (updatedCoupon == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "优惠券不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success("优惠券更新成功", updatedCoupon));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新优惠券失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "删除优惠券", description = "删除指定的优惠券")
    @DeleteMapping("/marketing/coupons/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteCoupon(
            @Parameter(description = "优惠券 ID", example = "1") @PathVariable Integer id) {
        Merchant merchant = getCurrentMerchant();
        try {
            boolean deleted = crmMarketingService.deleteCoupon(id, merchant.getId());
            if (!deleted) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "优惠券不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success("优惠券删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "删除优惠券失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取营销统计", description = "获取商家营销活动统计数据")
    @GetMapping("/marketing/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMarketingStats(
            @Parameter(description = "开始日期", example = "2024-01-01") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "结束日期", example = "2024-12-31") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        Merchant merchant = getCurrentMerchant();
        try {
            LocalDate start = startDate != null ? startDate : LocalDate.now().withDayOfMonth(1);
            LocalDate end = endDate != null ? endDate : LocalDate.now();
            Map<String, Object> stats = crmMarketingService.getMarketingStats(merchant.getId(), start, end);
            return ResponseEntity.ok(ApiResponse.success(stats));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取营销统计失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "批量发放优惠券", description = "批量向多个会员发放优惠券")
    @PostMapping("/marketing/coupons/batch-distribute")
    public ResponseEntity<ApiResponse<Map<String, Object>>> batchDistributeCoupons(
            @Parameter(description = "发放信息") @RequestBody Map<String, Object> request) {
        Merchant merchant = getCurrentMerchant();
        try {
            Integer couponId = (Integer) request.get("couponId");
            @SuppressWarnings("unchecked")
            List<Integer> memberIds = (List<Integer>) request.get("memberIds");

            if (couponId == null) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "优惠券 ID 不能为空"));
            }

            if (memberIds == null || memberIds.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "会员 ID 列表不能为空"));
            }

            int distributedCount = crmMarketingService.batchDistributeCoupon(
                    couponId, memberIds, merchant.getId());

            Map<String, Object> result = new HashMap<>();
            result.put("distributedCount", distributedCount);
            result.put("couponId", couponId);

            return ResponseEntity.ok(ApiResponse.success("批量发放优惠券成功", result));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "批量发放优惠券失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "导出活动列表", description = "导出营销活动列表为 Excel 文件")
    @GetMapping("/marketing/campaigns/export")
    public ResponseEntity<byte[]> exportCampaigns(
            @Parameter(description = "活动名称关键字") @RequestParam(required = false) String keyword,
            @Parameter(description = "活动状态") @RequestParam(required = false) String status,
            @Parameter(description = "开始日期", example = "2024-01-01") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "结束日期", example = "2024-12-31") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate,
            @Parameter(description = "导出格式", example = "excel") @RequestParam(defaultValue = "excel") String format) {
        Merchant merchant = getCurrentMerchant();
        try {
            byte[] fileContent = crmMarketingService.exportCampaigns(
                    merchant.getId(), keyword, status, startDate, endDate, format);
            String contentType = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
            if ("csv".equals(format)) {
                contentType = "text/csv";
            }
            return ResponseEntity.ok()
                    .contentType(org.springframework.http.MediaType.parseMediaType(contentType))
                    .header("Content-Disposition", "attachment; filename=campaigns." + format)
                    .body(fileContent);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
