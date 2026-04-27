package com.petshop.finance.controller;

import com.petshop.dto.ApiResponse;
import com.petshop.finance.dto.ClaimCallbackRequest;
import com.petshop.finance.dto.PolicyCallbackRequest;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping("/api/finance/insurance/callback")
@Tag(name = "保险回调接口", description = "处理保险公司回调通知")
public class InsuranceCallbackController {

    @PostMapping("/policy")
    @Operation(summary = "保单状态回调", description = "接收保险公司保单状态变更回调")
    public ApiResponse<String> policyCallback(@RequestBody PolicyCallbackRequest request) {
        log.info("收到保单状态回调: policyNumber={}, status={}, externalNo={}", 
                request.getPolicyNumber(), request.getStatus(), request.getExternalPolicyNo());
        
        try {
            if (!verifySign(request.getSign())) {
                log.warn("保单回调签名验证失败: policyNumber={}", request.getPolicyNumber());
                return ApiResponse.error(401, "签名验证失败");
            }
            
            switch (request.getStatus()) {
                case "ACTIVE":
                    log.info("保单已生效: policyNumber={}", request.getPolicyNumber());
                    break;
                case "EXPIRED":
                    log.info("保单已过期: policyNumber={}", request.getPolicyNumber());
                    break;
                case "CANCELLED":
                    log.info("保单已取消: policyNumber={}", request.getPolicyNumber());
                    break;
                case "SUSPENDED":
                    log.info("保单已暂停: policyNumber={}", request.getPolicyNumber());
                    break;
                default:
                    log.warn("未知的保单状态: policyNumber={}, status={}", 
                            request.getPolicyNumber(), request.getStatus());
            }
            
            return ApiResponse.success("保单状态回调处理成功");
            
        } catch (Exception e) {
            log.error("处理保单回调异常: policyNumber={}, error={}", 
                    request.getPolicyNumber(), e.getMessage(), e);
            return ApiResponse.error(500, "处理保单回调失败: " + e.getMessage());
        }
    }

    @PostMapping("/claim")
    @Operation(summary = "理赔状态回调", description = "接收保险公司理赔状态变更回调")
    public ApiResponse<String> claimCallback(@RequestBody ClaimCallbackRequest request) {
        log.info("收到理赔状态回调: claimNumber={}, status={}, externalNo={}", 
                request.getClaimNumber(), request.getStatus(), request.getExternalClaimNo());
        
        try {
            if (!verifySign(request.getSign())) {
                log.warn("理赔回调签名验证失败: claimNumber={}", request.getClaimNumber());
                return ApiResponse.error(401, "签名验证失败");
            }
            
            switch (request.getStatus()) {
                case "PENDING":
                    log.info("理赔申请已提交: claimNumber={}", request.getClaimNumber());
                    break;
                case "REVIEWING":
                    log.info("理赔审核中: claimNumber={}", request.getClaimNumber());
                    break;
                case "APPROVED":
                    log.info("理赔已批准: claimNumber={}, approvedAmount={}", 
                            request.getClaimNumber(), request.getApprovedAmount());
                    break;
                case "REJECTED":
                    log.info("理赔已拒绝: claimNumber={}, reason={}", 
                            request.getClaimNumber(), request.getRejectReason());
                    break;
                case "PAID":
                    log.info("理赔已支付: claimNumber={}, paidAmount={}", 
                            request.getClaimNumber(), request.getPaidAmount());
                    break;
                default:
                    log.warn("未知的理赔状态: claimNumber={}, status={}", 
                            request.getClaimNumber(), request.getStatus());
            }
            
            return ApiResponse.success("理赔状态回调处理成功");
            
        } catch (Exception e) {
            log.error("处理理赔回调异常: claimNumber={}, error={}", 
                    request.getClaimNumber(), e.getMessage(), e);
            return ApiResponse.error(500, "处理理赔回调失败: " + e.getMessage());
        }
    }

    private boolean verifySign(String sign) {
        return sign != null && !sign.isEmpty();
    }
}
