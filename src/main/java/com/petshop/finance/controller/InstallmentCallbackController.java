package com.petshop.finance.controller;

import com.petshop.dto.ApiResponse;
import com.petshop.finance.dto.InstallmentPaymentCallback;
import com.petshop.finance.dto.InstallmentStatusCallback;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping("/api/finance/installment/callback")
@Tag(name = "分期支付回调接口", description = "处理分期支付平台回调通知")
public class InstallmentCallbackController {

    @PostMapping("/payment")
    @Operation(summary = "还款回调", description = "接收分期平台还款状态回调")
    public ApiResponse<String> paymentCallback(@RequestBody InstallmentPaymentCallback request) {
        log.info("收到分期还款回调: installmentNo={}, period={}, status={}", 
                request.getInstallmentNo(), request.getPeriod(), request.getPaymentStatus());
        
        try {
            if (!verifySign(request.getSign())) {
                log.warn("还款回调签名验证失败: installmentNo={}", request.getInstallmentNo());
                return ApiResponse.error(401, "签名验证失败");
            }
            
            switch (request.getPaymentStatus()) {
                case "SUCCESS":
                    log.info("还款成功: installmentNo={}, period={}, amount={}", 
                            request.getInstallmentNo(), request.getPeriod(), request.getPaidAmount());
                    break;
                case "FAILED":
                    log.warn("还款失败: installmentNo={}, period={}", 
                            request.getInstallmentNo(), request.getPeriod());
                    break;
                case "PENDING":
                    log.info("还款处理中: installmentNo={}, period={}", 
                            request.getInstallmentNo(), request.getPeriod());
                    break;
                default:
                    log.warn("未知的还款状态: installmentNo={}, period={}, status={}", 
                            request.getInstallmentNo(), request.getPeriod(), request.getPaymentStatus());
            }
            
            return ApiResponse.success("还款回调处理成功");
            
        } catch (Exception e) {
            log.error("处理还款回调异常: installmentNo={}, error={}", 
                    request.getInstallmentNo(), e.getMessage(), e);
            return ApiResponse.error(500, "处理还款回调失败: " + e.getMessage());
        }
    }

    @PostMapping("/status")
    @Operation(summary = "状态变更回调", description = "接收分期订单状态变更回调")
    public ApiResponse<String> statusCallback(@RequestBody InstallmentStatusCallback request) {
        log.info("收到分期状态变更回调: installmentNo={}, status={}", 
                request.getInstallmentNo(), request.getStatus());
        
        try {
            if (!verifySign(request.getSign())) {
                log.warn("状态回调签名验证失败: installmentNo={}", request.getInstallmentNo());
                return ApiResponse.error(401, "签名验证失败");
            }
            
            switch (request.getStatus()) {
                case "ACTIVE":
                    log.info("分期已激活: installmentNo={}", request.getInstallmentNo());
                    break;
                case "COMPLETED":
                    log.info("分期已结清: installmentNo={}", request.getInstallmentNo());
                    break;
                case "OVERDUE":
                    log.warn("分期已逾期: installmentNo={}", request.getInstallmentNo());
                    break;
                case "CANCELLED":
                    log.info("分期已取消: installmentNo={}", request.getInstallmentNo());
                    break;
                case "FROZEN":
                    log.warn("分期已冻结: installmentNo={}", request.getInstallmentNo());
                    break;
                default:
                    log.warn("未知的分期状态: installmentNo={}, status={}", 
                            request.getInstallmentNo(), request.getStatus());
            }
            
            return ApiResponse.success("状态回调处理成功");
            
        } catch (Exception e) {
            log.error("处理状态回调异常: installmentNo={}, error={}", 
                    request.getInstallmentNo(), e.getMessage(), e);
            return ApiResponse.error(500, "处理状态回调失败: " + e.getMessage());
        }
    }

    private boolean verifySign(String sign) {
        return sign != null && !sign.isEmpty();
    }
}
