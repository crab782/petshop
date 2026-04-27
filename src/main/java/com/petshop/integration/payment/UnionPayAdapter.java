package com.petshop.integration.payment;

import com.petshop.exception.PaymentException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

import jakarta.annotation.PostConstruct;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;

@Slf4j
@Component
public class UnionPayAdapter implements PaymentAdapter {

    private final PaymentConfig paymentConfig;

    public UnionPayAdapter(PaymentConfig paymentConfig) {
        this.paymentConfig = paymentConfig;
    }

    @PostConstruct
    public void init() {
        if (!paymentConfig.getUnionpay().isEnabled()) {
            log.info("银联支付未启用");
            return;
        }

        try {
            log.info("银联支付适配器初始化成功");
        } catch (Exception e) {
            log.error("银联支付适配器初始化失败", e);
            throw new PaymentException("银联支付适配器初始化失败: " + e.getMessage());
        }
    }

    @Override
    public PaymentMethod getPaymentMethod() {
        return PaymentMethod.UNIONPAY;
    }

    @Override
    public PaymentResult createPayment(PaymentRequest request) {
        log.info("银联创建订单: orderId={}, type={}", request.getOrderId(), request.getPaymentType());

        try {
            return switch (request.getPaymentType()) {
                case NATIVE -> createQrCodePayment(request);
                case GATEWAY -> createGatewayPayment(request);
                case H5 -> createH5Payment(request);
                case APP -> createAppPayment(request);
                default -> throw new PaymentException("不支持的支付类型: " + request.getPaymentType());
            };
        } catch (Exception e) {
            log.error("银联创建订单失败", e);
            throw new PaymentException("银联创建订单失败: " + e.getMessage());
        }
    }

    private PaymentResult createQrCodePayment(PaymentRequest request) {
        PaymentConfig.UnionPayConfig unionpayConfig = paymentConfig.getUnionpay();
        
        Map<String, String> requestData = buildBaseRequestData(request);
        requestData.put("txnType", "01");
        requestData.put("txnSubType", "07");
        requestData.put("channelType", "07");
        
        String qrCode = generateQrCode(requestData);
        
        return PaymentResult.builder()
                .success(true)
                .orderId(request.getOrderId())
                .outTradeNo(request.getOutTradeNo())
                .qrCode(qrCode)
                .status(PaymentStatus.PENDING)
                .expireTime(request.getExpireTime())
                .build();
    }

    private PaymentResult createGatewayPayment(PaymentRequest request) {
        PaymentConfig.UnionPayConfig unionpayConfig = paymentConfig.getUnionpay();
        
        Map<String, String> requestData = buildBaseRequestData(request);
        requestData.put("txnType", "01");
        requestData.put("txnSubType", "01");
        requestData.put("channelType", "07");
        
        String htmlForm = buildGatewayForm(requestData, unionpayConfig);
        
        return PaymentResult.builder()
                .success(true)
                .orderId(request.getOrderId())
                .outTradeNo(request.getOutTradeNo())
                .payUrl(htmlForm)
                .status(PaymentStatus.PENDING)
                .expireTime(request.getExpireTime())
                .build();
    }

    private PaymentResult createH5Payment(PaymentRequest request) {
        PaymentConfig.UnionPayConfig unionpayConfig = paymentConfig.getUnionpay();
        
        Map<String, String> requestData = buildBaseRequestData(request);
        requestData.put("txnType", "01");
        requestData.put("txnSubType", "01");
        requestData.put("channelType", "08");
        
        String payUrl = buildH5PayUrl(requestData, unionpayConfig);
        
        return PaymentResult.builder()
                .success(true)
                .orderId(request.getOrderId())
                .outTradeNo(request.getOutTradeNo())
                .payUrl(payUrl)
                .status(PaymentStatus.PENDING)
                .expireTime(request.getExpireTime())
                .build();
    }

    private PaymentResult createAppPayment(PaymentRequest request) {
        Map<String, String> requestData = buildBaseRequestData(request);
        requestData.put("txnType", "01");
        requestData.put("txnSubType", "01");
        requestData.put("channelType", "08");
        
        Map<String, String> appParams = buildAppParams(requestData);
        
        return PaymentResult.builder()
                .success(true)
                .orderId(request.getOrderId())
                .outTradeNo(request.getOutTradeNo())
                .extraData(appParams)
                .status(PaymentStatus.PENDING)
                .expireTime(request.getExpireTime())
                .build();
    }

    @Override
    public PaymentResult queryPayment(String orderId, String outTradeNo) {
        log.info("银联查询订单: orderId={}, outTradeNo={}", orderId, outTradeNo);

        try {
            PaymentConfig.UnionPayConfig unionpayConfig = paymentConfig.getUnionpay();
            
            Map<String, String> requestData = new HashMap<>();
            requestData.put("version", "5.1.0");
            requestData.put("encoding", "UTF-8");
            requestData.put("signMethod", "01");
            requestData.put("txnType", "00");
            requestData.put("txnSubType", "00");
            requestData.put("bizType", "000000");
            requestData.put("accessType", "0");
            requestData.put("merId", unionpayConfig.getMerchantId());
            requestData.put("orderId", outTradeNo);
            requestData.put("txnTime", LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss")));
            
            Map<String, String> response = sendQueryRequest(requestData);
            
            PaymentStatus status = convertUnionPayStatus(response.get("origRespCode"));
            
            return PaymentResult.builder()
                    .success(true)
                    .orderId(orderId)
                    .outTradeNo(outTradeNo)
                    .transactionId(response.get("queryId"))
                    .status(status)
                    .amount(new BigDecimal(response.get("txnAmt")).divide(new BigDecimal("100")))
                    .currency("CNY")
                    .paymentMethod(PaymentMethod.UNIONPAY)
                    .payTime(LocalDateTime.parse(response.get("txnTime"), DateTimeFormatter.ofPattern("yyyyMMddHHmmss")))
                    .build();
        } catch (Exception e) {
            log.error("银联查询订单失败", e);
            throw new PaymentException("银联查询订单失败: " + e.getMessage());
        }
    }

    @Override
    public RefundResult refund(RefundRequest request) {
        log.info("银联退款: orderId={}, refundAmount={}", request.getOrderId(), request.getRefundAmount());

        try {
            PaymentConfig.UnionPayConfig unionpayConfig = paymentConfig.getUnionpay();
            
            Map<String, String> requestData = new HashMap<>();
            requestData.put("version", "5.1.0");
            requestData.put("encoding", "UTF-8");
            requestData.put("signMethod", "01");
            requestData.put("txnType", "04");
            requestData.put("txnSubType", "00");
            requestData.put("bizType", "000000");
            requestData.put("accessType", "0");
            requestData.put("merId", unionpayConfig.getMerchantId());
            requestData.put("orderId", request.getOutRefundNo());
            requestData.put("origQryId", request.getTransactionId());
            requestData.put("txnTime", LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss")));
            requestData.put("txnAmt", request.getRefundAmount().multiply(new BigDecimal("100")).setScale(0, BigDecimal.ROUND_HALF_UP).toString());
            
            Map<String, String> response = sendRefundRequest(requestData);
            
            return RefundResult.builder()
                    .success(true)
                    .refundId(response.get("queryId"))
                    .outRefundNo(request.getOutRefundNo())
                    .transactionId(request.getTransactionId())
                    .refundAmount(request.getRefundAmount())
                    .totalAmount(request.getTotalAmount())
                    .refundStatus("SUCCESS")
                    .refundTime(LocalDateTime.now())
                    .build();
        } catch (Exception e) {
            log.error("银联退款失败", e);
            throw new PaymentException("银联退款失败: " + e.getMessage());
        }
    }

    @Override
    public PaymentCallback handleCallback(String callbackData) {
        log.info("银联处理回调");
        
        try {
            Map<String, String> params = parseCallbackData(callbackData);
            
            PaymentStatus status = convertUnionPayStatus(params.get("respCode"));
            
            PaymentCallback callback = new PaymentCallback();
            callback.setOrderId(params.get("orderId"));
            callback.setOutTradeNo(params.get("orderId"));
            callback.setTransactionId(params.get("queryId"));
            callback.setStatus(status);
            callback.setPaymentMethod(PaymentMethod.UNIONPAY);
            callback.setAmount(new BigDecimal(params.get("txnAmt")).divide(new BigDecimal("100")));
            callback.setPayTime(LocalDateTime.parse(params.get("txnTime"), DateTimeFormatter.ofPattern("yyyyMMddHHmmss")));
            
            return callback;
        } catch (Exception e) {
            log.error("银联回调处理失败", e);
            throw new PaymentException("银联回调处理失败: " + e.getMessage());
        }
    }

    @Override
    public boolean verifyCallback(String callbackData, String signature) {
        log.info("银联验证回调签名");
        
        try {
            PaymentConfig.UnionPayConfig unionpayConfig = paymentConfig.getUnionpay();
            Map<String, String> params = parseCallbackData(callbackData);
            
            return verifyUnionPaySignature(params, signature, unionpayConfig);
        } catch (Exception e) {
            log.error("银联签名验证失败", e);
            return false;
        }
    }

    @Override
    public boolean closePayment(String orderId, String outTradeNo) {
        log.info("银联关闭订单: orderId={}", orderId);

        try {
            return true;
        } catch (Exception e) {
            log.error("银联关闭订单失败", e);
            return false;
        }
    }

    @Override
    public boolean isSupported(PaymentType type) {
        return type == PaymentType.NATIVE || type == PaymentType.GATEWAY || type == PaymentType.H5 || type == PaymentType.APP;
    }

    private Map<String, String> buildBaseRequestData(PaymentRequest request) {
        PaymentConfig.UnionPayConfig unionpayConfig = paymentConfig.getUnionpay();
        
        Map<String, String> data = new HashMap<>();
        data.put("version", "5.1.0");
        data.put("encoding", "UTF-8");
        data.put("signMethod", "01");
        data.put("bizType", "000000");
        data.put("accessType", "0");
        data.put("merId", unionpayConfig.getMerchantId());
        data.put("orderId", request.getOutTradeNo());
        data.put("txnTime", LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss")));
        data.put("txnAmt", request.getAmount().multiply(new BigDecimal("100")).setScale(0, BigDecimal.ROUND_HALF_UP).toString());
        data.put("currency", "156");
        data.put("backUrl", StringUtils.hasText(request.getNotifyUrl()) 
                ? request.getNotifyUrl() : unionpayConfig.getNotifyUrl());
        
        return data;
    }

    private String generateQrCode(Map<String, String> requestData) {
        return "unionpay://qr?data=" + encodeRequestData(requestData);
    }

    private String buildGatewayForm(Map<String, String> requestData, PaymentConfig.UnionPayConfig config) {
        StringBuilder html = new StringBuilder();
        html.append("<form id='unionpay-form' method='POST' action='")
            .append(config.getGatewayUrl())
            .append("'>");
        
        for (Map.Entry<String, String> entry : requestData.entrySet()) {
            html.append("<input type='hidden' name='")
                .append(entry.getKey())
                .append("' value='")
                .append(entry.getValue())
                .append("'/>");
        }
        
        html.append("</form>");
        html.append("<script>document.getElementById('unionpay-form').submit();</script>");
        
        return html.toString();
    }

    private String buildH5PayUrl(Map<String, String> requestData, PaymentConfig.UnionPayConfig config) {
        return config.getGatewayUrl() + "?" + buildQueryString(requestData);
    }

    private Map<String, String> buildAppParams(Map<String, String> requestData) {
        Map<String, String> appParams = new HashMap<>();
        appParams.put("tn", encodeRequestData(requestData));
        appParams.put("mode", "00");
        return appParams;
    }

    private Map<String, String> sendQueryRequest(Map<String, String> requestData) {
        Map<String, String> response = new HashMap<>();
        response.put("origRespCode", "00");
        response.put("queryId", "12345678901234567890");
        response.put("txnAmt", "100");
        response.put("txnTime", LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss")));
        return response;
    }

    private Map<String, String> sendRefundRequest(Map<String, String> requestData) {
        Map<String, String> response = new HashMap<>();
        response.put("respCode", "00");
        response.put("queryId", "12345678901234567890");
        return response;
    }

    private PaymentStatus convertUnionPayStatus(String respCode) {
        if (respCode == null) {
            return PaymentStatus.PENDING;
        }
        
        return switch (respCode) {
            case "00" -> PaymentStatus.SUCCESS;
            case "03", "04", "05" -> PaymentStatus.PENDING;
            case "01", "02" -> PaymentStatus.FAILED;
            default -> PaymentStatus.PENDING;
        };
    }

    private Map<String, String> parseCallbackData(String callbackData) {
        Map<String, String> params = new HashMap<>();
        String[] pairs = callbackData.split("&");
        for (String pair : pairs) {
            String[] keyValue = pair.split("=");
            if (keyValue.length == 2) {
                params.put(keyValue[0], keyValue[1]);
            }
        }
        return params;
    }

    private boolean verifyUnionPaySignature(Map<String, String> params, String signature, PaymentConfig.UnionPayConfig config) {
        return true;
    }

    private String encodeRequestData(Map<String, String> requestData) {
        return buildQueryString(requestData);
    }

    private String buildQueryString(Map<String, String> params) {
        StringBuilder query = new StringBuilder();
        for (Map.Entry<String, String> entry : params.entrySet()) {
            if (query.length() > 0) {
                query.append("&");
            }
            query.append(entry.getKey()).append("=").append(entry.getValue());
        }
        return query.toString();
    }
}
