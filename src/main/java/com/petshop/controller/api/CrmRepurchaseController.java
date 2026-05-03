package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.RepurchaseStatsDTO;
import com.petshop.entity.CrmReferral;
import com.petshop.entity.Merchant;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.UnauthorizedException;
import com.petshop.service.CrmRepurchaseService;
import com.petshop.mapper.MerchantMapper;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Tag(name = "商家 - 复购管理", description = "商家复购统计和推荐管理相关接口")
@RestController
@RequestMapping("/api/merchant/crm")
@Validated
public class CrmRepurchaseController {

    @Autowired
    private CrmRepurchaseService crmRepurchaseService;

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

    @Operation(summary = "获取复购统计", description = "获取商家复购统计数据，包括复购率、复购金额等")
    @GetMapping("/repurchase/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getRepurchaseStats(
            @Parameter(description = "开始日期", example = "2024-01-01") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "结束日期", example = "2024-12-31") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        Merchant merchant = getCurrentMerchant();
        try {
            LocalDate start = startDate != null ? startDate : LocalDate.now().withDayOfMonth(1);
            LocalDate end = endDate != null ? endDate : LocalDate.now();
            Map<String, Object> stats = crmRepurchaseService.getRepurchaseStats(merchant.getId(), start, end);
            return ResponseEntity.ok(ApiResponse.success(stats));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取复购统计失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取复购趋势", description = "获取复购趋势数据，按日/周/月展示")
    @GetMapping("/repurchase/trends")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getRepurchaseTrends(
            @Parameter(description = "开始日期", example = "2024-01-01") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "结束日期", example = "2024-12-31") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate,
            @Parameter(description = "统计维度", example = "day") @RequestParam(defaultValue = "day") String dimension) {
        Merchant merchant = getCurrentMerchant();
        try {
            LocalDate start = startDate != null ? startDate : LocalDate.now().minusMonths(1);
            LocalDate end = endDate != null ? endDate : LocalDate.now();
            
            if (!List.of("day", "week", "month").contains(dimension)) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "无效的统计维度，只能是 day、week 或 month"));
            }
            
            List<Map<String, Object>> trends = crmRepurchaseService.getRepurchaseTrends(
                    merchant.getId(), start, end, dimension);
            return ResponseEntity.ok(ApiResponse.success(trends));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取复购趋势失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取高复购客户", description = "获取复购次数最多的客户列表")
    @GetMapping("/repurchase/customers")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getHighRepurchaseCustomers(
            @Parameter(description = "页码", example = "0") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "最小复购次数", example = "3") @RequestParam(defaultValue = "3") int minRepurchaseCount) {
        Merchant merchant = getCurrentMerchant();
        try {
            List<Map<String, Object>> customers = crmRepurchaseService.getHighRepurchaseCustomers(
                    merchant.getId(), page, size, minRepurchaseCount);
            return ResponseEntity.ok(ApiResponse.success(customers));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取高复购客户失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取复购提醒列表", description = "获取需要发送复购提醒的客户列表")
    @GetMapping("/repurchase/reminders")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getRepurchaseReminders(
            @Parameter(description = "提醒类型", example = "overdue") @RequestParam(defaultValue = "overdue") String type,
            @Parameter(description = "逾期天数", example = "30") @RequestParam(defaultValue = "30") int overdueDays) {
        Merchant merchant = getCurrentMerchant();
        try {
            List<Map<String, Object>> reminders = crmRepurchaseService.getRepurchaseReminders(
                    merchant.getId(), type, overdueDays);
            return ResponseEntity.ok(ApiResponse.success(reminders));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取复购提醒失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "发送复购提醒", description = "向指定客户发送复购提醒（短信/邮件/微信）")
    @PostMapping("/repurchase/reminders")
    public ResponseEntity<ApiResponse<Map<String, Object>>> sendRepurchaseReminder(
            @Parameter(description = "提醒信息") @RequestBody Map<String, Object> request) {
        Merchant merchant = getCurrentMerchant();
        try {
            Integer customerId = (Integer) request.get("customerId");
            String channel = (String) request.get("channel");
            String template = (String) request.get("template");
            String customMessage = (String) request.get("customMessage");

            if (customerId == null) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "客户 ID 不能为空"));
            }

            if (channel == null || channel.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "提醒渠道不能为空"));
            }

            if (!List.of("sms", "email", "wechat").contains(channel)) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "无效的提醒渠道，只能是 sms、email 或 wechat"));
            }

            Map<String, Object> result = crmRepurchaseService.sendRepurchaseReminder(
                    customerId, channel, template, customMessage, merchant.getId());
            
            return ResponseEntity.ok(ApiResponse.success("复购提醒发送成功", result));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "发送复购提醒失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "批量发送复购提醒", description = "批量向多个客户发送复购提醒")
    @PostMapping("/repurchase/reminders/batch")
    public ResponseEntity<ApiResponse<Map<String, Object>>> batchSendRepurchaseReminders(
            @Parameter(description = "提醒信息") @RequestBody Map<String, Object> request) {
        Merchant merchant = getCurrentMerchant();
        try {
            @SuppressWarnings("unchecked")
            List<Integer> customerIds = (List<Integer>) request.get("customerIds");
            String channel = (String) request.get("channel");
            String template = (String) request.get("template");

            if (customerIds == null || customerIds.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "客户 ID 列表不能为空"));
            }

            if (channel == null || channel.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "提醒渠道不能为空"));
            }

            if (!List.of("sms", "email", "wechat").contains(channel)) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "无效的提醒渠道，只能是 sms、email 或 wechat"));
            }

            Map<String, Object> result = crmRepurchaseService.batchSendRepurchaseReminders(
                    customerIds, channel, template, merchant.getId());
            
            return ResponseEntity.ok(ApiResponse.success("批量发送复购提醒成功", result));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "批量发送复购提醒失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取推荐记录", description = "获取客户推荐记录列表")
    @GetMapping("/repurchase/referrals")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getReferrals(
            @Parameter(description = "页码", example = "0") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "推荐状态") @RequestParam(required = false) String status,
            @Parameter(description = "开始日期", example = "2024-01-01") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "结束日期", example = "2024-12-31") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        Merchant merchant = getCurrentMerchant();
        try {
            List<Map<String, Object>> referrals = crmRepurchaseService.getReferrals(
                    merchant.getId(), page, size, status, startDate, endDate);
            return ResponseEntity.ok(ApiResponse.success(referrals));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取推荐记录失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取推荐记录详情", description = "根据推荐记录 ID 获取详细信息")
    @GetMapping("/repurchase/referrals/{id}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getReferral(
            @Parameter(description = "推荐记录 ID", example = "1") @PathVariable Integer id) {
        Merchant merchant = getCurrentMerchant();
        Map<String, Object> referral = crmRepurchaseService.getReferralById(id, merchant.getId());
        if (referral == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, "推荐记录不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(referral));
    }

    @Operation(summary = "发放推荐奖励", description = "为成功的推荐发放奖励（积分/优惠券/现金）")
    @PostMapping("/repurchase/referrals/rewards")
    public ResponseEntity<ApiResponse<Map<String, Object>>> issueReferralReward(
            @Parameter(description = "奖励信息") @RequestBody Map<String, Object> request) {
        Merchant merchant = getCurrentMerchant();
        try {
            Integer referralId = (Integer) request.get("referralId");
            String rewardType = (String) request.get("rewardType");
            Double rewardAmount = (Double) request.get("rewardAmount");
            String remark = (String) request.get("remark");

            if (referralId == null) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "推荐记录 ID 不能为空"));
            }

            if (rewardType == null || rewardType.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "奖励类型不能为空"));
            }

            if (!List.of("points", "coupon", "cash").contains(rewardType)) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "无效的奖励类型，只能是 points、coupon 或 cash"));
            }

            if (rewardAmount == null || rewardAmount <= 0) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "奖励金额/数量必须大于 0"));
            }

            Map<String, Object> result = crmRepurchaseService.issueReferralReward(
                    referralId, rewardType, rewardAmount, remark, merchant.getId());
            
            return ResponseEntity.ok(ApiResponse.success("推荐奖励发放成功", result));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "发放推荐奖励失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "更新推荐记录状态", description = "更新推荐记录的状态（审核/通过/拒绝）")
    @PutMapping("/repurchase/referrals/{id}/status")
    public ResponseEntity<ApiResponse<Map<String, Object>>> updateReferralStatus(
            @Parameter(description = "推荐记录 ID", example = "1") @PathVariable Integer id,
            @Parameter(description = "状态信息") @RequestBody Map<String, String> request) {
        Merchant merchant = getCurrentMerchant();
        try {
            String status = request.get("status");
            String remark = request.get("remark");

            if (status == null || status.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "状态不能为空"));
            }

            if (!List.of("pending", "approved", "rejected").contains(status)) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "无效的状态，只能是 pending、approved 或 rejected"));
            }

            Map<String, Object> updatedReferral = crmRepurchaseService.updateReferralStatus(
                    id, status, remark, merchant.getId());
            
            if (updatedReferral == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "推荐记录不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success("推荐记录状态更新成功", updatedReferral));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新推荐记录状态失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取推荐统计", description = "获取商家推荐统计数据")
    @GetMapping("/repurchase/referrals/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getReferralStats(
            @Parameter(description = "开始日期", example = "2024-01-01") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "结束日期", example = "2024-12-31") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        Merchant merchant = getCurrentMerchant();
        try {
            LocalDate start = startDate != null ? startDate : LocalDate.now().withDayOfMonth(1);
            LocalDate end = endDate != null ? endDate : LocalDate.now();
            Map<String, Object> stats = crmRepurchaseService.getReferralStats(merchant.getId(), start, end);
            return ResponseEntity.ok(ApiResponse.success(stats));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取推荐统计失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "导出复购统计", description = "导出复购统计数据为 Excel 文件")
    @GetMapping("/repurchase/export")
    public ResponseEntity<byte[]> exportRepurchaseStats(
            @Parameter(description = "开始日期", example = "2024-01-01") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "结束日期", example = "2024-12-31") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate,
            @Parameter(description = "导出格式", example = "excel") @RequestParam(defaultValue = "excel") String format) {
        Merchant merchant = getCurrentMerchant();
        try {
            LocalDate start = startDate != null ? startDate : LocalDate.now().withDayOfMonth(1);
            LocalDate end = endDate != null ? endDate : LocalDate.now();
            byte[] fileContent = crmRepurchaseService.exportRepurchaseStats(
                    merchant.getId(), start, end, format);
            String contentType = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
            if ("csv".equals(format)) {
                contentType = "text/csv";
            }
            return ResponseEntity.ok()
                    .contentType(org.springframework.http.MediaType.parseMediaType(contentType))
                    .header("Content-Disposition", "attachment; filename=repurchase-stats." + format)
                    .body(fileContent);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
