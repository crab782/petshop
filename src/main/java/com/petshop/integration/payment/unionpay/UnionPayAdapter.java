package com.petshop.integration.payment.unionpay;

import com.petshop.exception.PaymentException;
import com.petshop.integration.payment.*;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.security.cert.Certificate;
import java.security.cert.CertificateFactory;
import java.security.spec.PKCS8EncodedKeySpec;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Component
@RequiredArgsConstructor
public class UnionPayAdapter implements PaymentAdapter {

    private static final Logger log = LoggerFactory.getLogger(UnionPayAdapter.class);

    private final PaymentConfig paymentConfig;
    private final RestTemplate restTemplate;

    private static final DateTimeFormatter UNIONPAY_TIME_FORMAT = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");
    private static final String VERSION = "5.1.0";
    private static final String ENCODING = "UTF-8";
    private static final String SIGN_METHOD = "01";

    @Override
    public PaymentMethod getPaymentMethod() {
        return PaymentMethod.UNIONPAY;
    }

    @Override
    public PaymentResult createPayment(PaymentRequest request) {
        log.info("银联支付创建订单: orderId={}, type={}", request.getOrderId(), request.getPaymentType());

        try {
            return switch (request.getPaymentType()) {
                case NATIVE -> createQrCodePayment(request);
                case GATEWAY -> createGatewayPayment(request);
                case APP -> createAppPayment(request);
                default -> throw new PaymentException("不支持的银联支付类型: " + request.getPaymentType());
            };
        } catch (Exception e) {
            log.error("银联支付创建订单失败", e);
            throw new PaymentException("银联支付创建订单失败: " + e.getMessage(), e);
        }
    }

    private PaymentResult createQrCodePayment(PaymentRequest request) {
        Map<String, String> params = buildBaseParams();
        params.put("txnType", "01");
        params.put("txnSubType", "07");
        params.put("bizType", "000000");
        params.put("channelType", "08");
        params.put("orderId", request.getOutTradeNo());
        params.put("txnAmt", String.valueOf(request.getAmount().multiply(new BigDecimal("100")).intValue()));
        params.put("currency", "156");
        params.put("backUrl", paymentConfig.getUnionpay().getNotifyUrl());
        params.put("reqReserved", request.getAttach());

        if (request.getExpireTime() != null) {
            params.put("payTimeout", formatUnionPayTime(request.getExpireTime()));
        }

        sign(params);

        String response = sendRequest(paymentConfig.getUnionpay().getGatewayUrl() + "/gateway/api/backTransReq.do", params);
        Map<String, String> result = parseResponse(response);

        if (!"00".equals(result.get("respCode"))) {
            throw new PaymentException(result.get("respCode"), result.get("respMsg"));
        }

        return PaymentResult.builder()
                .success(true)
                .orderId(request.getOrderId())
                .outTradeNo(request.getOutTradeNo())
                .qrCode(result.get("qrCode"))
                .status(PaymentStatus.PENDING)
                .build();
    }

    private PaymentResult createGatewayPayment(PaymentRequest request) {
        Map<String, String> params = buildBaseParams();
        params.put("txnType", "01");
        params.put("txnSubType", "01");
        params.put("bizType", "000201");
        params.put("channelType", "07");
        params.put("orderId", request.getOutTradeNo());
        params.put("txnAmt", String.valueOf(request.getAmount().multiply(new BigDecimal("100")).intValue()));
        params.put("currency", "156");
        params.put("frontUrl", paymentConfig.getUnionpay().getReturnUrl());
        params.put("backUrl", paymentConfig.getUnionpay().getNotifyUrl());
        params.put("reqReserved", request.getAttach());

        if (request.getExpireTime() != null) {
            params.put("payTimeout", formatUnionPayTime(request.getExpireTime()));
        }

        sign(params);

        String htmlForm = buildHtmlForm(paymentConfig.getUnionpay().getGatewayUrl() + "/gateway/api/frontTransReq.do", params);

        return PaymentResult.builder()
                .success(true)
                .orderId(request.getOrderId())
                .outTradeNo(request.getOutTradeNo())
                .payUrl(htmlForm)
                .status(PaymentStatus.PENDING)
                .build();
    }

    private PaymentResult createAppPayment(PaymentRequest request) {
        Map<String, String> params = buildBaseParams();
        params.put("txnType", "01");
        params.put("txnSubType", "01");
        params.put("bizType", "000201");
        params.put("channelType", "08");
        params.put("orderId", request.getOutTradeNo());
        params.put("txnAmt", String.valueOf(request.getAmount().multiply(new BigDecimal("100")).intValue()));
        params.put("currency", "156");
        params.put("backUrl", paymentConfig.getUnionpay().getNotifyUrl());
        params.put("reqReserved", request.getAttach());

        if (request.getExpireTime() != null) {
            params.put("payTimeout", formatUnionPayTime(request.getExpireTime()));
        }

        sign(params);

        String response = sendRequest(paymentConfig.getUnionpay().getGatewayUrl() + "/gateway/api/appTransReq.do", params);
        Map<String, String> result = parseResponse(response);

        if (!"00".equals(result.get("respCode"))) {
            throw new PaymentException(result.get("respCode"), result.get("respMsg"));
        }

        Map<String, String> appParams = new HashMap<>();
        appParams.put("tn", result.get("tn"));
        appParams.put("mode", "01");

        return PaymentResult.builder()
                .success(true)
                .orderId(request.getOrderId())
                .outTradeNo(request.getOutTradeNo())
                .extraData(appParams)
                .status(PaymentStatus.PENDING)
                .build();
    }

    @Override
    public PaymentResult queryPayment(String orderId, String outTradeNo) {
        log.info("银联查询订单: orderId={}", orderId);

        try {
            Map<String, String> params = buildBaseParams();
            params.put("txnType", "00");
            params.put("txnSubType", "00");
            params.put("bizType", "000000");
            params.put("orderId", outTradeNo != null ? outTradeNo : orderId);

            sign(params);

            String response = sendRequest(paymentConfig.getUnionpay().getGatewayUrl() + "/gateway/api/queryTransReq.do", params);
            Map<String, String> result = parseResponse(response);

            if (!"00".equals(result.get("respCode"))) {
                throw new PaymentException(result.get("respCode"), result.get("respMsg"));
            }

            return buildQueryResult(result);
        } catch (Exception e) {
            log.error("银联查询订单失败", e);
            throw new PaymentException("银联查询订单失败: " + e.getMessage(), e);
        }
    }

    @Override
    public RefundResult refund(RefundRequest request) {
        log.info("银联退款: orderId={}, refundAmount={}", request.getOrderId(), request.getRefundAmount());

        try {
            Map<String, String> params = buildBaseParams();
            params.put("txnType", "04");
            params.put("txnSubType", "00");
            params.put("bizType", "000201");
            params.put("channelType", "07");
            params.put("orderId", request.getOutRefundNo());
            params.put("origQryId", request.getTransactionId());
            params.put("txnAmt", String.valueOf(request.getRefundAmount().multiply(new BigDecimal("100")).intValue()));
            params.put("backUrl", paymentConfig.getUnionpay().getNotifyUrl());

            sign(params);

            String response = sendRequest(paymentConfig.getUnionpay().getGatewayUrl() + "/gateway/api/backTransReq.do", params);
            Map<String, String> result = parseResponse(response);

            if (!"00".equals(result.get("respCode"))) {
                throw new PaymentException(result.get("respCode"), result.get("respMsg"));
            }

            return RefundResult.success(
                    result.get("queryId"),
                    request.getOutRefundNo(),
                    request.getRefundAmount()
            );
        } catch (Exception e) {
            log.error("银联退款失败", e);
            throw new PaymentException("银联退款失败: " + e.getMessage(), e);
        }
    }

    @Override
    public PaymentCallback handleCallback(String callbackData) {
        log.info("处理银联回调");

        try {
            Map<String, String> params = parseResponse(callbackData);

            PaymentStatus status = "00".equals(params.get("respCode")) ? 
                    PaymentStatus.SUCCESS : PaymentStatus.FAILED;

            return PaymentCallback.builder()
                    .orderId(params.get("orderId"))
                    .transactionId(params.get("queryId"))
                    .status(status)
                    .amount(new BigDecimal(params.get("txnAmt")).divide(new BigDecimal("100")))
                    .currency("CNY")
                    .paymentMethod(PaymentMethod.UNIONPAY)
                    .payTime(parseUnionPayTime(params.get("txnTime")))
                    .rawCallbackData(callbackData)
                    .signatureValid(true)
                    .build();
        } catch (Exception e) {
            log.error("处理银联回调失败", e);
            throw new PaymentException("处理银联回调失败: " + e.getMessage(), e);
        }
    }

    @Override
    public boolean verifyCallback(String callbackData, String signature) {
        try {
            Map<String, String> params = parseResponse(callbackData);
            return verifySign(params);
        } catch (Exception e) {
            log.error("验证银联回调签名失败", e);
            return false;
        }
    }

    @Override
    public boolean closePayment(String orderId, String outTradeNo) {
        log.info("关闭银联订单: orderId={}", orderId);

        try {
            Map<String, String> params = buildBaseParams();
            params.put("txnType", "31");
            params.put("txnSubType", "00");
            params.put("bizType", "000201");
            params.put("channelType", "07");
            params.put("orderId", outTradeNo != null ? outTradeNo : orderId);

            sign(params);

            String response = sendRequest(paymentConfig.getUnionpay().getGatewayUrl() + "/gateway/api/backTransReq.do", params);
            Map<String, String> result = parseResponse(response);

            return "00".equals(result.get("respCode"));
        } catch (Exception e) {
            log.error("关闭银联订单失败", e);
            return false;
        }
    }

    @Override
    public boolean isSupported(PaymentType type) {
        return type == PaymentType.NATIVE || 
               type == PaymentType.GATEWAY || 
               type == PaymentType.APP;
    }

    private Map<String, String> buildBaseParams() {
        Map<String, String> params = new TreeMap<>();
        params.put("version", VERSION);
        params.put("encoding", ENCODING);
        params.put("signMethod", SIGN_METHOD);
        params.put("merId", paymentConfig.getUnionpay().getMerchantId());
        params.put("txnTime", formatUnionPayTime(LocalDateTime.now()));
        return params;
    }

    private void sign(Map<String, String> params) {
        try {
            String signData = buildSignData(params);
            PrivateKey privateKey = loadPrivateKey();
            Signature signature = Signature.getInstance("SHA256withRSA");
            signature.initSign(privateKey);
            signature.update(signData.getBytes(StandardCharsets.UTF_8));
            byte[] signBytes = signature.sign();
            params.put("signature", Base64.getEncoder().encodeToString(signBytes));
            params.put("certId", getCertId());
        } catch (Exception e) {
            throw new PaymentException("银联签名失败", e);
        }
    }

    private boolean verifySign(Map<String, String> params) {
        try {
            String signature = params.remove("signature");
            String signData = buildSignData(params);
            Certificate cert = loadCertificate();
            Signature sig = Signature.getInstance("SHA256withRSA");
            sig.initVerify(cert);
            sig.update(signData.getBytes(StandardCharsets.UTF_8));
            return sig.verify(Base64.getDecoder().decode(signature));
        } catch (Exception e) {
            log.error("银联验签失败", e);
            return false;
        }
    }

    private String buildSignData(Map<String, String> params) {
        return params.entrySet().stream()
                .filter(entry -> entry.getValue() != null && !entry.getValue().isEmpty())
                .sorted(Map.Entry.comparingByKey())
                .map(entry -> entry.getKey() + "=" + entry.getValue())
                .reduce((a, b) -> a + "&" + b)
                .orElse("");
    }

    private PrivateKey loadPrivateKey() throws Exception {
        // TODO: 从配置的证书路径加载私钥
        return null;
    }

    private Certificate loadCertificate() throws Exception {
        // TODO: 从配置的证书路径加载证书
        return null;
    }

    private String getCertId() {
        // TODO: 获取证书ID
        return "";
    }

    private String formatUnionPayTime(LocalDateTime time) {
        return time.format(UNIONPAY_TIME_FORMAT);
    }

    private LocalDateTime parseUnionPayTime(String time) {
        if (time == null || time.isEmpty()) {
            return null;
        }
        return LocalDateTime.parse(time, UNIONPAY_TIME_FORMAT);
    }

    private String sendRequest(String url, Map<String, String> params) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);

            String body = params.entrySet().stream()
                    .map(entry -> entry.getKey() + "=" + java.net.URLEncoder.encode(entry.getValue(), StandardCharsets.UTF_8))
                    .reduce((a, b) -> a + "&" + b)
                    .orElse("");

            HttpEntity<String> request = new HttpEntity<>(body, headers);
            ResponseEntity<String> response = restTemplate.postForEntity(url, request, String.class);

            return response.getBody();
        } catch (Exception e) {
            throw new PaymentException("发送银联请求失败", e);
        }
    }

    private String buildHtmlForm(String url, Map<String, String> params) {
        StringBuilder html = new StringBuilder();
        html.append("<html><head><meta charset=\"UTF-8\"></head><body>");
        html.append("<form id=\"pay_form\" method=\"post\" action=\"").append(url).append("\">");
        
        for (Map.Entry<String, String> entry : params.entrySet()) {
            html.append("<input type=\"hidden\" name=\"").append(entry.getKey())
                .append("\" value=\"").append(entry.getValue()).append("\"/>");
        }
        
        html.append("</form>");
        html.append("<script>document.getElementById('pay_form').submit();</script>");
        html.append("</body></html>");
        
        return html.toString();
    }

    private Map<String, String> parseResponse(String response) {
        Map<String, String> result = new HashMap<>();
        if (response == null || response.isEmpty()) {
            return result;
        }
        
        String[] pairs = response.split("&");
        for (String pair : pairs) {
            String[] keyValue = pair.split("=", 2);
            if (keyValue.length == 2) {
                result.put(keyValue[0], java.net.URLDecoder.decode(keyValue[1], StandardCharsets.UTF_8));
            }
        }
        
        return result;
    }

    private PaymentResult buildQueryResult(Map<String, String> result) {
        PaymentStatus status = switch (result.get("origRespCode")) {
            case "00" -> PaymentStatus.SUCCESS;
            case "03" -> PaymentStatus.PENDING;
            case "04", "05" -> PaymentStatus.FAILED;
            default -> PaymentStatus.PENDING;
        };

        return PaymentResult.builder()
                .success(true)
                .orderId(result.get("orderId"))
                .transactionId(result.get("queryId"))
                .status(status)
                .amount(new BigDecimal(result.get("txnAmt")).divide(new BigDecimal("100")))
                .currency("CNY")
                .paymentMethod(PaymentMethod.UNIONPAY)
                .payTime(parseUnionPayTime(result.get("txnTime")))
                .build();
    }
}
