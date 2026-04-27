package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.integration.payment.*;
import com.petshop.exception.PaymentException;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.servlet.http.HttpServletRequest;
import java.io.BufferedReader;
import java.util.Enumeration;

@Slf4j
@RestController
@RequestMapping("/api/payment/callback")
@RequiredArgsConstructor
@Tag(name = "支付回调", description = "第三方支付回调接口")
public class PaymentCallbackController {

    private final PaymentService paymentService;
    private final PaymentCallbackHandler callbackHandler;

    @PostMapping("/wechat")
    @Operation(summary = "微信支付回调", description = "处理微信支付异步通知")
    public ResponseEntity<String> wechatCallback(HttpServletRequest request) {
        log.info("收到微信支付回调");
        
        try {
            String callbackData = readRequestBody(request);
            String signature = request.getHeader("Wechatpay-Signature");
            
            PaymentCallback callback = paymentService.handleCallback(
                    PaymentMethod.WECHAT, callbackData, signature);
            
            callbackHandler.handleCallback(callback);
            
            return ResponseEntity.ok("{\"code\":\"SUCCESS\",\"message\":\"成功\"}");
        } catch (PaymentException e) {
            log.error("微信支付回调处理失败", e);
            return ResponseEntity.ok("{\"code\":\"FAIL\",\"message\":\"" + e.getMessage() + "\"}");
        } catch (Exception e) {
            log.error("微信支付回调处理异常", e);
            return ResponseEntity.ok("{\"code\":\"FAIL\",\"message\":\"系统异常\"}");
        }
    }

    @PostMapping("/alipay")
    @Operation(summary = "支付宝回调", description = "处理支付宝异步通知")
    public ResponseEntity<String> alipayCallback(HttpServletRequest request) {
        log.info("收到支付宝支付回调");
        
        try {
            String callbackData = buildCallbackData(request);
            String signature = request.getParameter("sign");
            
            PaymentCallback callback = paymentService.handleCallback(
                    PaymentMethod.ALIPAY, callbackData, signature);
            
            callbackHandler.handleCallback(callback);
            
            return ResponseEntity.ok("success");
        } catch (PaymentException e) {
            log.error("支付宝支付回调处理失败", e);
            return ResponseEntity.ok("fail");
        } catch (Exception e) {
            log.error("支付宝支付回调处理异常", e);
            return ResponseEntity.ok("fail");
        }
    }

    @PostMapping("/unionpay")
    @Operation(summary = "银联支付回调", description = "处理银联支付异步通知")
    public ResponseEntity<String> unionpayCallback(HttpServletRequest request) {
        log.info("收到银联支付回调");
        
        try {
            String callbackData = buildCallbackData(request);
            String signature = request.getParameter("signature");
            
            PaymentCallback callback = paymentService.handleCallback(
                    PaymentMethod.UNIONPAY, callbackData, signature);
            
            callbackHandler.handleCallback(callback);
            
            return ResponseEntity.ok("success");
        } catch (PaymentException e) {
            log.error("银联支付回调处理失败", e);
            return ResponseEntity.ok("fail");
        } catch (Exception e) {
            log.error("银联支付回调处理异常", e);
            return ResponseEntity.ok("fail");
        }
    }

    @PostMapping("/applepay")
    @Operation(summary = "Apple Pay回调", description = "处理Apple Pay支付通知")
    public ResponseEntity<ApiResponse<PaymentCallback>> applepayCallback(
            @RequestBody String callbackData,
            @RequestHeader(value = "Signature", required = false) String signature) {
        log.info("收到Apple Pay回调");
        
        try {
            PaymentCallback callback = paymentService.handleCallback(
                    PaymentMethod.APPLEPAY, callbackData, signature);
            
            callbackHandler.handleCallback(callback);
            
            return ResponseEntity.ok(ApiResponse.success(callback));
        } catch (PaymentException e) {
            log.error("Apple Pay回调处理失败", e);
            return ResponseEntity.ok(ApiResponse.error(e.getMessage()));
        }
    }

    @PostMapping("/googlepay")
    @Operation(summary = "Google Pay回调", description = "处理Google Pay支付通知")
    public ResponseEntity<ApiResponse<PaymentCallback>> googlepayCallback(
            @RequestBody String callbackData,
            @RequestHeader(value = "Signature", required = false) String signature) {
        log.info("收到Google Pay回调");
        
        try {
            PaymentCallback callback = paymentService.handleCallback(
                    PaymentMethod.GOOGLEPAY, callbackData, signature);
            
            callbackHandler.handleCallback(callback);
            
            return ResponseEntity.ok(ApiResponse.success(callback));
        } catch (PaymentException e) {
            log.error("Google Pay回调处理失败", e);
            return ResponseEntity.ok(ApiResponse.error(e.getMessage()));
        }
    }

    private String readRequestBody(HttpServletRequest request) {
        try {
            BufferedReader reader = request.getReader();
            StringBuilder sb = new StringBuilder();
            String line;
            while ((line = reader.readLine()) != null) {
                sb.append(line);
            }
            return sb.toString();
        } catch (Exception e) {
            log.error("读取请求体失败", e);
            return "";
        }
    }

    private String buildCallbackData(HttpServletRequest request) {
        StringBuilder sb = new StringBuilder();
        Enumeration<String> parameterNames = request.getParameterNames();
        boolean first = true;
        
        while (parameterNames.hasMoreElements()) {
            String name = parameterNames.nextElement();
            String value = request.getParameter(name);
            
            if (!first) {
                sb.append("&");
            }
            sb.append(name).append("=").append(value);
            first = false;
        }
        
        return sb.toString();
    }
}
