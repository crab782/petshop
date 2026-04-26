package com.petshop.integration.payment;

import com.petshop.exception.PaymentException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.TimeUnit;

@Slf4j
@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentConfig paymentConfig;
    private final List<PaymentAdapter> paymentAdapters;
    private final Map<String, PaymentAdapter> adapterMap = new ConcurrentHashMap<>();

    public PaymentResult createPayment(PaymentRequest request) {
        log.info("创建支付订单: orderId={}, method={}, type={}", 
                request.getOrderId(), request.getPaymentMethod(), request.getPaymentType());

        PaymentAdapter adapter = getAdapter(request.getPaymentMethod());
        
        if (!adapter.isSupported(request.getPaymentType())) {
            throw new PaymentException("不支持的支付类型: " + request.getPaymentType());
        }

        return adapter.createPayment(request);
    }

    public PaymentResult queryPayment(String orderId, String outTradeNo, PaymentMethod method) {
        log.info("查询支付订单: orderId={}, outTradeNo={}", orderId, outTradeNo);
        
        PaymentAdapter adapter = getAdapter(method);
        return adapter.queryPayment(orderId, outTradeNo);
    }

    public RefundResult refund(RefundRequest request, PaymentMethod method) {
        log.info("发起退款: orderId={}, refundAmount={}", request.getOrderId(), request.getRefundAmount());
        
        PaymentAdapter adapter = getAdapter(method);
        return adapter.refund(request);
    }

    public PaymentCallback handleCallback(PaymentMethod method, String callbackData, String signature) {
        log.info("处理支付回调: method={}", method);
        
        PaymentAdapter adapter = getAdapter(method);
        
        if (!adapter.verifyCallback(callbackData, signature)) {
            throw new PaymentException("签名验证失败");
        }
        
        return adapter.handleCallback(callbackData);
    }

    public boolean closePayment(String orderId, String outTradeNo, PaymentMethod method) {
        log.info("关闭支付订单: orderId={}", orderId);
        
        PaymentAdapter adapter = getAdapter(method);
        return adapter.closePayment(orderId, outTradeNo);
    }

    public PaymentResult createPaymentWithRetry(PaymentRequest request, int maxRetries) {
        int retryCount = 0;
        PaymentException lastException = null;

        while (retryCount < maxRetries) {
            try {
                return createPayment(request);
            } catch (PaymentException e) {
                lastException = e;
                retryCount++;
                log.warn("支付创建失败，第{}次重试: {}", retryCount, e.getMessage());
                
                if (retryCount < maxRetries) {
                    try {
                        TimeUnit.SECONDS.sleep(1 + retryCount);
                    } catch (InterruptedException ie) {
                        Thread.currentThread().interrupt();
                        break;
                    }
                }
            }
        }

        throw lastException != null ? lastException : new PaymentException("支付创建失败");
    }

    private PaymentAdapter getAdapter(PaymentMethod method) {
        return adapterMap.computeIfAbsent(method.getCode(), k -> {
            if (!paymentConfig.isPaymentEnabled(method)) {
                throw new PaymentException("支付方式未启用: " + method.getDescription());
            }
            
            return paymentAdapters.stream()
                    .filter(adapter -> adapter.getPaymentMethod() == method)
                    .findFirst()
                    .orElseThrow(() -> new PaymentException("未找到支付适配器: " + method.getDescription()));
        });
    }

    public List<PaymentMethod> getEnabledPaymentMethods() {
        return paymentAdapters.stream()
                .map(PaymentAdapter::getPaymentMethod)
                .filter(paymentConfig::isPaymentEnabled)
                .toList();
    }
}
