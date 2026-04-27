package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.integration.payment.*;
import com.petshop.exception.PaymentException;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@RestController
@RequestMapping("/api/payment")
@RequiredArgsConstructor
@Tag(name = "支付管理", description = "支付相关接口")
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/create")
    @Operation(summary = "创建支付订单", description = "创建支付订单并返回支付信息")
    public ApiResponse<PaymentResult> createPayment(@RequestBody PaymentRequest request) {
        log.info("创建支付订单: orderId={}, method={}, type={}", 
                request.getOrderId(), request.getPaymentMethod(), request.getPaymentType());
        
        try {
            PaymentResult result = paymentService.createPayment(request);
            return ApiResponse.success(result);
        } catch (PaymentException e) {
            log.error("创建支付订单失败", e);
            return ApiResponse.error(e.getMessage());
        }
    }

    @GetMapping("/query")
    @Operation(summary = "查询支付订单", description = "查询支付订单状态")
    public ApiResponse<PaymentResult> queryPayment(
            @RequestParam String orderId,
            @RequestParam(required = false) String outTradeNo,
            @RequestParam(required = false) String method) {
        log.info("查询支付订单: orderId={}, outTradeNo={}", orderId, outTradeNo);
        
        try {
            PaymentMethod paymentMethod = method != null 
                    ? PaymentMethod.fromCode(method) 
                    : PaymentMethod.WECHAT;
            
            PaymentResult result = paymentService.queryPayment(orderId, outTradeNo, paymentMethod);
            return ApiResponse.success(result);
        } catch (PaymentException e) {
            log.error("查询支付订单失败", e);
            return ApiResponse.error(e.getMessage());
        }
    }

    @PostMapping("/refund")
    @Operation(summary = "申请退款", description = "申请订单退款")
    public ApiResponse<RefundResult> refund(
            @RequestBody RefundRequest request,
            @RequestParam(required = false) String method) {
        log.info("申请退款: orderId={}, refundAmount={}", request.getOrderId(), request.getRefundAmount());
        
        try {
            PaymentMethod paymentMethod = method != null 
                    ? PaymentMethod.fromCode(method) 
                    : PaymentMethod.WECHAT;
            
            RefundResult result = paymentService.refund(request, paymentMethod);
            return ApiResponse.success(result);
        } catch (PaymentException e) {
            log.error("申请退款失败", e);
            return ApiResponse.error(e.getMessage());
        }
    }

    @PostMapping("/close")
    @Operation(summary = "关闭支付订单", description = "关闭未支付的订单")
    public ApiResponse<Boolean> closePayment(
            @RequestParam String orderId,
            @RequestParam(required = false) String outTradeNo,
            @RequestParam(required = false) String method) {
        log.info("关闭支付订单: orderId={}", orderId);
        
        try {
            PaymentMethod paymentMethod = method != null 
                    ? PaymentMethod.fromCode(method) 
                    : PaymentMethod.WECHAT;
            
            boolean result = paymentService.closePayment(orderId, outTradeNo, paymentMethod);
            return ApiResponse.success(result);
        } catch (PaymentException e) {
            log.error("关闭支付订单失败", e);
            return ApiResponse.error(e.getMessage());
        }
    }

    @GetMapping("/methods")
    @Operation(summary = "获取启用的支付方式", description = "获取系统启用的所有支付方式")
    public ApiResponse<List<PaymentMethodInfo>> getEnabledPaymentMethods() {
        log.info("获取启用的支付方式");
        
        List<PaymentMethod> methods = paymentService.getEnabledPaymentMethods();
        List<PaymentMethodInfo> methodInfos = methods.stream()
                .map(method -> new PaymentMethodInfo(
                        method.getCode(),
                        method.getDescription(),
                        getPaymentMethodDescription(method)
                ))
                .collect(Collectors.toList());
        
        return ApiResponse.success(methodInfos);
    }

    private String getPaymentMethodDescription(PaymentMethod method) {
        return switch (method) {
            case WECHAT -> "使用微信扫码或APP支付";
            case ALIPAY -> "使用支付宝扫码或APP支付";
            case UNIONPAY -> "使用银联卡支付";
            case APPLEPAY -> "使用Apple Pay支付";
            case GOOGLEPAY -> "使用Google Pay支付";
        };
    }

    @lombok.Data
    @lombok.AllArgsConstructor
    public static class PaymentMethodInfo {
        private String code;
        private String name;
        private String description;
    }
}
