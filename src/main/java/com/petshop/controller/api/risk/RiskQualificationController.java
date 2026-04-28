package com.petshop.controller.api.risk;

import com.petshop.dto.request.QualificationAuditRequest;
import com.petshop.dto.response.PageResult;
import com.petshop.dto.response.ApiResponse;
import com.petshop.entity.risk.MerchantQualification;
import com.petshop.service.risk.MerchantQualificationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * 资质风控 Controller
 * 处理商家资质审核、资质到期提醒、虚假资质处理等业务
 */
@Slf4j
@RestController
@RequestMapping("/api/admin/risk/qualification")
@Tag(name = "资质风控管理", description = "商家资质审核、到期提醒、虚假资质管理 API")
@RequiredArgsConstructor
public class RiskQualificationController {

    private final MerchantQualificationService merchantQualificationService;

    /**
     * 获取资质审核列表
     */
    @GetMapping("/audit-list")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取资质审核列表", description = "获取待审核、已审核的资质列表")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "禁止访问")
    })
    public ApiResponse<PageResult<MerchantQualification>> getAuditList(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page,
            @Parameter(description = "每页条数", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "资质类型") @RequestParam(required = false) String qualificationType,
            @Parameter(description = "审核状态") @RequestParam(required = false) String auditStatus,
            @Parameter(description = "商家 ID") @RequestParam(required = false) Long merchantId,
            @Parameter(description = "开始时间") @RequestParam(required = false) String startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) String endTime) {
        
        try {
            PageResult<MerchantQualification> result = merchantQualificationService.getAuditList(page, size, qualificationType, auditStatus, merchantId, startTime, endTime);
            return ApiResponse.success(result);
        } catch (Exception e) {
            log.error("获取资质审核列表失败", e);
            return ApiResponse.error("获取资质审核列表失败：" + e.getMessage());
        }
    }

    /**
     * 获取资质详情
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取资质详情", description = "根据 ID 获取资质详细信息")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "记录不存在"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<MerchantQualification> getDetail(
            @Parameter(description = "资质 ID", required = true) @PathVariable Long id) {
        
        try {
            MerchantQualification qualification = merchantQualificationService.getDetail(id);
            if (qualification == null) {
                return ApiResponse.error("记录不存在");
            }
            return ApiResponse.success(qualification);
        } catch (Exception e) {
            log.error("获取资质详情失败，ID: {}", id, e);
            return ApiResponse.error("获取资质详情失败：" + e.getMessage());
        }
    }

    /**
     * 审核资质
     */
    @PostMapping("/audit")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "审核资质", description = "对商家资质进行审核，包括通过、拒绝等操作")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "参数错误"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Void> auditQualification(
            @Parameter(description = "审核请求", required = true) @Valid @RequestBody QualificationAuditRequest request) {
        
        try {
            merchantQualificationService.auditQualification(request);
            return ApiResponse.success("审核成功");
        } catch (Exception e) {
            log.error("审核资质失败", e);
            return ApiResponse.error("审核失败：" + e.getMessage());
        }
    }

    /**
     * 获取资质到期提醒列表
     */
    @GetMapping("/expiring-list")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取资质到期提醒列表", description = "获取即将到期的资质列表")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<PageResult<MerchantQualification>> getExpiringList(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page,
            @Parameter(description = "每页条数", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "到期天数", example = "30") @RequestParam(defaultValue = "30") Integer days) {
        
        try {
            PageResult<MerchantQualification> result = merchantQualificationService.getExpiringList(page, size, days);
            return ApiResponse.success(result);
        } catch (Exception e) {
            log.error("获取资质到期提醒列表失败", e);
            return ApiResponse.error("获取资质到期提醒列表失败：" + e.getMessage());
        }
    }

    /**
     * 获取已过期资质列表
     */
    @GetMapping("/expired-list")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取已过期资质列表", description = "获取已过期的资质列表")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<PageResult<MerchantQualification>> getExpiredList(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page,
            @Parameter(description = "每页条数", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "商家 ID") @RequestParam(required = false) Long merchantId) {
        
        try {
            PageResult<MerchantQualification> result = merchantQualificationService.getExpiredList(page, size, merchantId);
            return ApiResponse.success(result);
        } catch (Exception e) {
            log.error("获取已过期资质列表失败", e);
            return ApiResponse.error("获取已过期资质列表失败：" + e.getMessage());
        }
    }

    /**
     * 获取虚假资质列表
     */
    @GetMapping("/fake-list")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取虚假资质列表", description = "获取被标记为虚假的资质列表")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<PageResult<MerchantQualification>> getFakeList(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page,
            @Parameter(description = "每页条数", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "商家 ID") @RequestParam(required = false) Long merchantId,
            @Parameter(description = "开始时间") @RequestParam(required = false) String startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) String endTime) {
        
        try {
            PageResult<MerchantQualification> result = merchantQualificationService.getFakeList(page, size, merchantId, startTime, endTime);
            return ApiResponse.success(result);
        } catch (Exception e) {
            log.error("获取虚假资质列表失败", e);
            return ApiResponse.error("获取虚假资质列表失败：" + e.getMessage());
        }
    }

    /**
     * 标记虚假资质
     */
    @PostMapping("/mark-fake")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "标记虚假资质", description = "将资质标记为虚假资质")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "参数错误"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Void> markFakeQualification(
            @Parameter(description = "资质 ID", required = true) @RequestParam Long id,
            @Parameter(description = "标记原因", required = true) @RequestParam String reason,
            @Parameter(description = "备注") @RequestParam(required = false) String remark) {
        
        try {
            merchantQualificationService.markFakeQualification(id, reason, remark);
            return ApiResponse.success("标记成功");
        } catch (Exception e) {
            log.error("标记虚假资质失败", e);
            return ApiResponse.error("标记失败：" + e.getMessage());
        }
    }

    /**
     * 取消虚假资质标记
     */
    @PostMapping("/cancel-fake")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "取消虚假资质标记", description = "取消资质的虚假标记")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "参数错误"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Void> cancelFakeQualification(
            @Parameter(description = "资质 ID", required = true) @RequestParam Long id,
            @Parameter(description = "取消原因") @RequestParam(required = false) String reason) {
        
        try {
            merchantQualificationService.cancelFakeQualification(id, reason);
            return ApiResponse.success("取消成功");
        } catch (Exception e) {
            log.error("取消虚假资质标记失败", e);
            return ApiResponse.error("取消失败：" + e.getMessage());
        }
    }

    /**
     * 获取资质统计
     */
    @GetMapping("/statistics")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取资质统计", description = "获取资质相关统计数据")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Map<String, Object>> getStatistics(
            @Parameter(description = "开始时间") @RequestParam(required = false) String startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) String endTime) {
        
        try {
            Map<String, Object> statistics = merchantQualificationService.getStatistics(startTime, endTime);
            return ApiResponse.success(statistics);
        } catch (Exception e) {
            log.error("获取资质统计失败", e);
            return ApiResponse.error("获取资质统计失败：" + e.getMessage());
        }
    }

    /**
     * 批量审核资质
     */
    @PostMapping("/batch-audit")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "批量审核资质", description = "批量审核多个资质")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "参数错误"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Void> batchAuditQualification(
            @Parameter(description = "资质 ID 列表", required = true) @RequestBody List<Long> ids,
            @Parameter(description = "审核结果", required = true) @RequestParam String auditResult,
            @Parameter(description = "审核意见") @RequestParam(required = false) String auditRemark) {
        
        try {
            merchantQualificationService.batchAuditQualification(ids, auditResult, auditRemark);
            return ApiResponse.success("批量审核成功");
        } catch (Exception e) {
            log.error("批量审核资质失败", e);
            return ApiResponse.error("批量审核失败：" + e.getMessage());
        }
    }

    /**
     * 发送到期提醒通知
     */
    @PostMapping("/send-expire-notice")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "发送到期提醒通知", description = "向商家发送资质到期提醒通知")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "参数错误"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Void> sendExpireNotice(
            @Parameter(description = "资质 ID", required = true) @RequestParam Long id) {
        
        try {
            merchantQualificationService.sendExpireNotice(id);
            return ApiResponse.success("发送成功");
        } catch (Exception e) {
            log.error("发送到期提醒通知失败", e);
            return ApiResponse.error("发送失败：" + e.getMessage());
        }
    }
}
