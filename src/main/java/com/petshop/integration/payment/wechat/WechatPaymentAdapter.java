package com.petshop.integration.payment.wechat;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.dataformat.xml.XmlMapper;
import com.petshop.exception.PaymentException;
import com.petshop.integration.payment.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Component
@RequiredArgsConstructor
public class WechatPaymentAdapter implements PaymentAdapter {

    private final PaymentConfig paymentConfig;
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper = new ObjectMapper();
    private final XmlMapper xmlMapper = new XmlMapper();

    private static final String UNIFIED_ORDER_URL = "https://api.mch.weixin.qq.com/pay/unifiedorder";
    private static final String ORDER_QUERY_URL = "https://api.mch.weixin.qq.com/pay/orderquery";
    private static final String REFUND_URL = "https://api.mch.weixin.qq.com/secapi/pay/refund";
    private static final String CLOSE_ORDER_URL = "https://api.mch.weixin.qq.com/pay/closeorder";

    @Override
    public PaymentMethod getPaymentMethod() {
        return PaymentMethod.WECHAT;
    }

    @Override
    public PaymentResult createPayment(PaymentRequest request) {
        log.info("微信支付创建订单: orderId={}, type={}", request.getOrderId(), request.getPaymentType());

        try {
            Map<String, String> params = buildUnifiedOrderParams(request);
            String sign = generateSign(params);
            params.put("sign", sign);

            String xmlResponse = sendRequest(UNIFIED_ORDER_URL, params);
            Map<String, String> response = parseXmlResponse(xmlResponse);

            if (!"SUCCESS".equals(response.get("return_code"))) {
                throw new PaymentException("WECHAT_COMM_ERROR", response.get("return_msg"));
            }

            if (!"SUCCESS".equals(response.get("result_code"))) {
                throw new PaymentException(response.get("err_code"), response.get("err_code_des"));
            }

            return buildPaymentResult(request, response);
        } catch (Exception e) {
            log.error("微信支付创建订单失败", e);
            throw new PaymentException("微信支付创建订单失败: " + e.getMessage(), e);
        }
    }

    @Override
    public PaymentResult queryPayment(String orderId, String outTradeNo) {
        log.info("微信支付查询订单: orderId={}", orderId);

        try {
            Map<String, String> params = new TreeMap<>();
            params.put("appid", paymentConfig.getWechat().getAppId());
            params.put("mch_id", paymentConfig.getWechat().getMchId());
            params.put("out_trade_no", outTradeNo != null ? outTradeNo : orderId);
            params.put("nonce_str", generateNonceStr());

            String sign = generateSign(params);
            params.put("sign", sign);

            String xmlResponse = sendRequest(ORDER_QUERY_URL, params);
            Map<String, String> response = parseXmlResponse(xmlResponse);

            if (!"SUCCESS".equals(response.get("return_code"))) {
                throw new PaymentException("WECHAT_COMM_ERROR", response.get("return_msg"));
            }

            return buildQueryResult(response);
        } catch (Exception e) {
            log.error("微信支付查询订单失败", e);
            throw new PaymentException("微信支付查询订单失败: " + e.getMessage(), e);
        }
    }

    @Override
    public RefundResult refund(RefundRequest request) {
        log.info("微信支付退款: orderId={}, refundAmount={}", request.getOrderId(), request.getRefundAmount());

        try {
            Map<String, String> params = new TreeMap<>();
            params.put("appid", paymentConfig.getWechat().getAppId());
            params.put("mch_id", paymentConfig.getWechat().getMchId());
            params.put("nonce_str", generateNonceStr());
            params.put("transaction_id", request.getTransactionId());
            params.put("out_trade_no", request.getOutTradeNo());
            params.put("out_refund_no", request.getOutRefundNo());
            params.put("total_fee", String.valueOf(request.getTotalAmount().multiply(new BigDecimal("100")).intValue()));
            params.put("refund_fee", String.valueOf(request.getRefundAmount().multiply(new BigDecimal("100")).intValue()));
            params.put("refund_desc", request.getReason());
            params.put("notify_url", paymentConfig.getWechat().getRefundNotifyUrl());

            String sign = generateSign(params);
            params.put("sign", sign);

            String xmlResponse = sendRequest(REFUND_URL, params);
            Map<String, String> response = parseXmlResponse(xmlResponse);

            if (!"SUCCESS".equals(response.get("return_code"))) {
                throw new PaymentException("WECHAT_COMM_ERROR", response.get("return_msg"));
            }

            if (!"SUCCESS".equals(response.get("result_code"))) {
                throw new PaymentException(response.get("err_code"), response.get("err_code_des"));
            }

            return RefundResult.success(
                    response.get("refund_id"),
                    request.getOutRefundNo(),
                    request.getRefundAmount()
            );
        } catch (Exception e) {
            log.error("微信支付退款失败", e);
            throw new PaymentException("微信支付退款失败: " + e.getMessage(), e);
        }
    }

    @Override
    public PaymentCallback handleCallback(String callbackData) {
        log.info("处理微信支付回调");

        try {
            Map<String, String> response = parseXmlResponse(callbackData);

            if (!"SUCCESS".equals(response.get("return_code"))) {
                throw new PaymentException("WECHAT_CALLBACK_ERROR", "回调状态异常");
            }

            return PaymentCallback.builder()
                    .orderId(response.get("out_trade_no"))
                    .transactionId(response.get("transaction_id"))
                    .status("SUCCESS".equals(response.get("result_code")) ? 
                            PaymentStatus.SUCCESS : PaymentStatus.FAILED)
                    .amount(new BigDecimal(response.get("total_fee")).divide(new BigDecimal("100")))
                    .currency(response.get("fee_type"))
                    .paymentMethod(PaymentMethod.WECHAT)
                    .buyerId(response.get("openid"))
                    .payTime(parseWechatTime(response.get("time_end")))
                    .rawCallbackData(callbackData)
                    .signatureValid(true)
                    .build();
        } catch (Exception e) {
            log.error("处理微信支付回调失败", e);
            throw new PaymentException("处理微信支付回调失败: " + e.getMessage(), e);
        }
    }

    @Override
    public boolean verifyCallback(String callbackData, String signature) {
        try {
            Map<String, String> params = parseXmlResponse(callbackData);
            String calculatedSign = generateSign(params);
            return calculatedSign.equals(signature);
        } catch (Exception e) {
            log.error("验证微信支付回调签名失败", e);
            return false;
        }
    }

    @Override
    public boolean closePayment(String orderId, String outTradeNo) {
        log.info("关闭微信支付订单: orderId={}", orderId);

        try {
            Map<String, String> params = new TreeMap<>();
            params.put("appid", paymentConfig.getWechat().getAppId());
            params.put("mch_id", paymentConfig.getWechat().getMchId());
            params.put("out_trade_no", outTradeNo != null ? outTradeNo : orderId);
            params.put("nonce_str", generateNonceStr());

            String sign = generateSign(params);
            params.put("sign", sign);

            String xmlResponse = sendRequest(CLOSE_ORDER_URL, params);
            Map<String, String> response = parseXmlResponse(xmlResponse);

            return "SUCCESS".equals(response.get("return_code")) && 
                   "SUCCESS".equals(response.get("result_code"));
        } catch (Exception e) {
            log.error("关闭微信支付订单失败", e);
            return false;
        }
    }

    @Override
    public boolean isSupported(PaymentType type) {
        return type == PaymentType.NATIVE || 
               type == PaymentType.H5 || 
               type == PaymentType.JSAPI ||
               type == PaymentType.APP;
    }

    private Map<String, String> buildUnifiedOrderParams(PaymentRequest request) {
        Map<String, String> params = new TreeMap<>();
        params.put("appid", paymentConfig.getWechat().getAppId());
        params.put("mch_id", paymentConfig.getWechat().getMchId());
        params.put("nonce_str", generateNonceStr());
        params.put("body", request.getSubject());
        params.put("out_trade_no", request.getOutTradeNo());
        params.put("total_fee", String.valueOf(request.getAmount().multiply(new BigDecimal("100")).intValue()));
        params.put("spbill_create_ip", request.getClientIp());
        params.put("notify_url", paymentConfig.getWechat().getNotifyUrl());
        params.put("trade_type", getTradeType(request.getPaymentType()));
        
        if (request.getAttach() != null) {
            params.put("attach", request.getAttach());
        }
        
        if (request.getPaymentType() == PaymentType.JSAPI && request.getOpenid() != null) {
            params.put("openid", request.getOpenid());
        }

        if (request.getExpireTime() != null) {
            params.put("time_expire", formatWechatTime(request.getExpireTime()));
        }

        return params;
    }

    private String getTradeType(PaymentType type) {
        return switch (type) {
            case NATIVE -> "NATIVE";
            case H5 -> "MWEB";
            case JSAPI -> "JSAPI";
            case APP -> "APP";
            default -> throw new PaymentException("不支持的微信支付类型: " + type);
        };
    }

    private PaymentResult buildPaymentResult(PaymentRequest request, Map<String, String> response) {
        PaymentResult.PaymentResultBuilder builder = PaymentResult.builder()
                .success(true)
                .orderId(request.getOrderId())
                .outTradeNo(request.getOutTradeNo())
                .prepayId(response.get("prepay_id"))
                .status(PaymentStatus.PENDING);

        if (request.getPaymentType() == PaymentType.NATIVE) {
            builder.qrCode(response.get("code_url"));
        } else if (request.getPaymentType() == PaymentType.H5) {
            builder.payUrl(response.get("mweb_url"));
        } else if (request.getPaymentType() == PaymentType.JSAPI) {
            Map<String, String> jsapiParams = buildJsapiParams(response.get("prepay_id"));
            builder.extraData(jsapiParams);
        }

        return builder.build();
    }

    private Map<String, String> buildJsapiParams(String prepayId) {
        Map<String, String> params = new TreeMap<>();
        params.put("appId", paymentConfig.getWechat().getAppId());
        params.put("timeStamp", String.valueOf(System.currentTimeMillis() / 1000));
        params.put("nonceStr", generateNonceStr());
        params.put("package", "prepay_id=" + prepayId);
        params.put("signType", "MD5");
        params.put("paySign", generateSign(params));
        return params;
    }

    private PaymentResult buildQueryResult(Map<String, String> response) {
        PaymentStatus status = switch (response.get("trade_state")) {
            case "SUCCESS" -> PaymentStatus.SUCCESS;
            case "REFUND" -> PaymentStatus.REFUNDED;
            case "NOTPAY" -> PaymentStatus.PENDING;
            case "CLOSED" -> PaymentStatus.CANCELLED;
            case "REVOKED" -> PaymentStatus.CANCELLED;
            case "USERPAYING" -> PaymentStatus.PROCESSING;
            case "PAYERROR" -> PaymentStatus.FAILED;
            default -> PaymentStatus.PENDING;
        };

        return PaymentResult.builder()
                .success(true)
                .orderId(response.get("out_trade_no"))
                .transactionId(response.get("transaction_id"))
                .status(status)
                .amount(new BigDecimal(response.get("total_fee")).divide(new BigDecimal("100")))
                .currency(response.get("fee_type"))
                .paymentMethod(PaymentMethod.WECHAT)
                .buyerId(response.get("openid"))
                .payTime(parseWechatTime(response.get("time_end")))
                .build();
    }

    private String generateSign(Map<String, String> params) {
        try {
            String signStr = params.entrySet().stream()
                    .filter(entry -> entry.getValue() != null && !entry.getValue().isEmpty())
                    .filter(entry -> !"sign".equals(entry.getKey()))
                    .sorted(Map.Entry.comparingByKey())
                    .map(entry -> entry.getKey() + "=" + entry.getValue())
                    .collect(Collectors.joining("&"));

            signStr += "&key=" + paymentConfig.getWechat().getApiKey();

            MessageDigest md = MessageDigest.getInstance("MD5");
            byte[] digest = md.digest(signStr.getBytes(StandardCharsets.UTF_8));
            return bytesToHex(digest).toUpperCase();
        } catch (Exception e) {
            throw new PaymentException("生成签名失败", e);
        }
    }

    private String bytesToHex(byte[] bytes) {
        StringBuilder sb = new StringBuilder();
        for (byte b : bytes) {
            sb.append(String.format("%02x", b));
        }
        return sb.toString();
    }

    private String generateNonceStr() {
        return UUID.randomUUID().toString().replace("-", "").substring(0, 32);
    }

    private String formatWechatTime(LocalDateTime time) {
        return time.format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"));
    }

    private LocalDateTime parseWechatTime(String time) {
        if (time == null || time.isEmpty()) {
            return null;
        }
        return LocalDateTime.parse(time, DateTimeFormatter.ofPattern("yyyyMMddHHmmss"));
    }

    private String sendRequest(String url, Map<String, String> params) {
        try {
            String xml = mapToXml(params);
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_XML);
            
            HttpEntity<String> request = new HttpEntity<>(xml, headers);
            ResponseEntity<String> response = restTemplate.postForEntity(url, request, String.class);
            
            return response.getBody();
        } catch (Exception e) {
            throw new PaymentException("发送微信支付请求失败", e);
        }
    }

    private String mapToXml(Map<String, String> params) {
        StringBuilder xml = new StringBuilder("<xml>");
        for (Map.Entry<String, String> entry : params.entrySet()) {
            xml.append("<").append(entry.getKey()).append(">")
               .append(entry.getValue())
               .append("</").append(entry.getKey()).append(">");
        }
        xml.append("</xml>");
        return xml.toString();
    }

    private Map<String, String> parseXmlResponse(String xml) {
        try {
            Map<String, String> result = new HashMap<>();
            xml = xml.replaceAll("<\\?xml.*\\?>", "").trim();
            
            while (xml.contains("<") && xml.contains(">")) {
                int start = xml.indexOf("<") + 1;
                int end = xml.indexOf(">");
                String key = xml.substring(start, end);
                
                xml = xml.substring(end + 1);
                int valueEnd = xml.indexOf("</" + key + ">");
                String value = xml.substring(0, valueEnd);
                
                result.put(key, value);
                xml = xml.substring(valueEnd + key.length() + 3);
            }
            
            return result;
        } catch (Exception e) {
            throw new PaymentException("解析微信支付响应失败", e);
        }
    }
}
