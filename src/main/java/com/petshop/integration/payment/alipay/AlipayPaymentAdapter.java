package com.petshop.integration.payment.alipay;

import com.alipay.api.AlipayApiException;
import com.alipay.api.AlipayClient;
import com.alipay.api.DefaultAlipayClient;
import com.alipay.api.domain.*;
import com.alipay.api.internal.util.AlipaySignature;
import com.alipay.api.request.*;
import com.alipay.api.response.*;
import com.petshop.exception.PaymentException;
import com.petshop.integration.payment.RefundRequest;
import com.petshop.integration.payment.RefundResult;
import com.petshop.integration.payment.PaymentCallback;
import com.petshop.integration.payment.PaymentAdapter;
import com.petshop.integration.payment.PaymentConfig;
import com.petshop.integration.payment.PaymentMethod;
import com.petshop.integration.payment.PaymentRequest;
import com.petshop.integration.payment.PaymentResult;
import com.petshop.integration.payment.PaymentStatus;
import com.petshop.integration.payment.PaymentType;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import jakarta.annotation.PostConstruct;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;

@Slf4j
@Component
public class AlipayPaymentAdapter implements PaymentAdapter {

    private final PaymentConfig paymentConfig;
    private AlipayClient alipayClient;

    private static final DateTimeFormatter ALIPAY_TIME_FORMAT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    public AlipayPaymentAdapter(PaymentConfig paymentConfig) {
        this.paymentConfig = paymentConfig;
    }

    @PostConstruct
    public void init() {
        PaymentConfig.AlipayConfig config = paymentConfig.getAlipay();
        alipayClient = new DefaultAlipayClient(
                config.getGatewayUrl(),
                config.getAppId(),
                config.getPrivateKey(),
                "json",
                config.getCharset(),
                config.getAlipayPublicKey(),
                config.getSignType()
        );
    }

    @Override
    public PaymentMethod getPaymentMethod() {
        return PaymentMethod.ALIPAY;
    }

    @Override
    public PaymentResult createPayment(PaymentRequest request) {
        log.info("支付宝创建订单: orderId={}, type={}", request.getOrderId(), request.getPaymentType());

        try {
            return switch (request.getPaymentType()) {
                case NATIVE -> createNativePayment(request);
                case H5 -> createH5Payment(request);
                case JSAPI -> createJsapiPayment(request);
                case APP -> createAppPayment(request);
                default -> throw new PaymentException("不支持的支付宝支付类型: " + request.getPaymentType());
            };
        } catch (AlipayApiException e) {
            log.error("支付宝创建订单失败", e);
            throw new PaymentException(e.getErrCode(), e.getErrMsg(), e);
        }
    }

    private PaymentResult createNativePayment(PaymentRequest request) throws AlipayApiException {
        AlipayTradePrecreateRequest alipayRequest = new AlipayTradePrecreateRequest();
        alipayRequest.setNotifyUrl(paymentConfig.getAlipay().getNotifyUrl());

        AlipayTradePrecreateModel model = new AlipayTradePrecreateModel();
        model.setOutTradeNo(request.getOutTradeNo());
        model.setTotalAmount(request.getAmount().setScale(2, BigDecimal.ROUND_HALF_UP).toString());
        model.setSubject(request.getSubject());
        model.setBody(request.getBody());
        
        if (request.getExpireTime() != null) {
            model.setTimeoutExpress(calculateTimeout(request.getExpireTime()));
        }
        
        alipayRequest.setBizModel(model);

        AlipayTradePrecreateResponse response = alipayClient.execute(alipayRequest);

        if (!response.isSuccess()) {
            throw new PaymentException(response.getCode(), response.getMsg());
        }

        return PaymentResult.builder()
                .success(true)
                .orderId(request.getOrderId())
                .outTradeNo(request.getOutTradeNo())
                .qrCode(response.getQrCode())
                .status(PaymentStatus.PENDING)
                .build();
    }

    private PaymentResult createH5Payment(PaymentRequest request) throws AlipayApiException {
        AlipayTradeWapPayRequest alipayRequest = new AlipayTradeWapPayRequest();
        alipayRequest.setNotifyUrl(paymentConfig.getAlipay().getNotifyUrl());
        alipayRequest.setReturnUrl(paymentConfig.getAlipay().getReturnUrl());

        AlipayTradeWapPayModel model = new AlipayTradeWapPayModel();
        model.setOutTradeNo(request.getOutTradeNo());
        model.setTotalAmount(request.getAmount().setScale(2, BigDecimal.ROUND_HALF_UP).toString());
        model.setSubject(request.getSubject());
        model.setBody(request.getBody());
        model.setProductCode("QUICK_WAP_WAY");
        
        if (request.getExpireTime() != null) {
            model.setTimeoutExpress(calculateTimeout(request.getExpireTime()));
        }
        
        alipayRequest.setBizModel(model);

        AlipayTradeWapPayResponse response = alipayClient.pageExecute(alipayRequest);

        if (!response.isSuccess()) {
            throw new PaymentException(response.getCode(), response.getMsg());
        }

        return PaymentResult.builder()
                .success(true)
                .orderId(request.getOrderId())
                .outTradeNo(request.getOutTradeNo())
                .payUrl(response.getBody())
                .status(PaymentStatus.PENDING)
                .build();
    }

    private PaymentResult createJsapiPayment(PaymentRequest request) throws AlipayApiException {
        AlipayTradeCreateRequest alipayRequest = new AlipayTradeCreateRequest();
        alipayRequest.setNotifyUrl(paymentConfig.getAlipay().getNotifyUrl());

        AlipayTradeCreateModel model = new AlipayTradeCreateModel();
        model.setOutTradeNo(request.getOutTradeNo());
        model.setTotalAmount(request.getAmount().setScale(2, BigDecimal.ROUND_HALF_UP).toString());
        model.setSubject(request.getSubject());
        model.setBody(request.getBody());
        model.setBuyerId(request.getOpenid());
        model.setProductCode("JSAPI_PAY");
        
        if (request.getExpireTime() != null) {
            model.setTimeoutExpress(calculateTimeout(request.getExpireTime()));
        }
        
        alipayRequest.setBizModel(model);

        AlipayTradeCreateResponse response = alipayClient.execute(alipayRequest);

        if (!response.isSuccess()) {
            throw new PaymentException(response.getCode(), response.getMsg());
        }

        Map<String, String> extraData = new HashMap<>();
        extraData.put("trade_no", response.getTradeNo());

        return PaymentResult.builder()
                .success(true)
                .orderId(request.getOrderId())
                .outTradeNo(request.getOutTradeNo())
                .transactionId(response.getTradeNo())
                .extraData(extraData)
                .status(PaymentStatus.PENDING)
                .build();
    }

    private PaymentResult createAppPayment(PaymentRequest request) throws AlipayApiException {
        AlipayTradeAppPayRequest alipayRequest = new AlipayTradeAppPayRequest();
        alipayRequest.setNotifyUrl(paymentConfig.getAlipay().getNotifyUrl());

        AlipayTradeAppPayModel model = new AlipayTradeAppPayModel();
        model.setOutTradeNo(request.getOutTradeNo());
        model.setTotalAmount(request.getAmount().setScale(2, BigDecimal.ROUND_HALF_UP).toString());
        model.setSubject(request.getSubject());
        model.setBody(request.getBody());
        model.setProductCode("QUICK_MSECURITY_PAY");
        
        if (request.getExpireTime() != null) {
            model.setTimeoutExpress(calculateTimeout(request.getExpireTime()));
        }
        
        alipayRequest.setBizModel(model);

        AlipayTradeAppPayResponse response = alipayClient.sdkExecute(alipayRequest);

        if (!response.isSuccess()) {
            throw new PaymentException(response.getCode(), response.getMsg());
        }

        return PaymentResult.builder()
                .success(true)
                .orderId(request.getOrderId())
                .outTradeNo(request.getOutTradeNo())
                .payUrl(response.getBody())
                .status(PaymentStatus.PENDING)
                .build();
    }

    @Override
    public PaymentResult queryPayment(String orderId, String outTradeNo) {
        log.info("支付宝查询订单: orderId={}", orderId);

        try {
            AlipayTradeQueryRequest alipayRequest = new AlipayTradeQueryRequest();

            AlipayTradeQueryModel model = new AlipayTradeQueryModel();
            model.setOutTradeNo(outTradeNo != null ? outTradeNo : orderId);
            alipayRequest.setBizModel(model);

            AlipayTradeQueryResponse response = alipayClient.execute(alipayRequest);

            if (!response.isSuccess()) {
                throw new PaymentException(response.getCode(), response.getMsg());
            }

            return buildQueryResult(response);
        } catch (AlipayApiException e) {
            log.error("支付宝查询订单失败", e);
            throw new PaymentException(e.getErrCode(), e.getErrMsg(), e);
        }
    }

    @Override
    public RefundResult refund(RefundRequest request) {
        log.info("支付宝退款: orderId={}, refundAmount={}", request.getOrderId(), request.getRefundAmount());

        try {
            AlipayTradeRefundRequest alipayRequest = new AlipayTradeRefundRequest();

            AlipayTradeRefundModel model = new AlipayTradeRefundModel();
            model.setOutTradeNo(request.getOutTradeNo());
            model.setTradeNo(request.getTransactionId());
            model.setRefundAmount(request.getRefundAmount().setScale(2, BigDecimal.ROUND_HALF_UP).toString());
            model.setRefundReason(request.getReason());
            model.setOutRequestNo(request.getOutRefundNo());
            alipayRequest.setBizModel(model);

            AlipayTradeRefundResponse response = alipayClient.execute(alipayRequest);

            if (!response.isSuccess()) {
                throw new PaymentException(response.getCode(), response.getMsg());
            }

            return RefundResult.success(
                    response.getTradeNo(),
                    request.getOutRefundNo(),
                    request.getRefundAmount()
            );
        } catch (AlipayApiException e) {
            log.error("支付宝退款失败", e);
            throw new PaymentException(e.getErrCode(), e.getErrMsg(), e);
        }
    }

    @Override
    public PaymentCallback handleCallback(String callbackData) {
        log.info("处理支付宝回调");

        try {
            Map<String, String> params = parseCallbackParams(callbackData);
            
            PaymentStatus status = "TRADE_SUCCESS".equals(params.get("trade_status")) || 
                                   "TRADE_FINISHED".equals(params.get("trade_status")) ?
                                   PaymentStatus.SUCCESS : PaymentStatus.FAILED;

            return PaymentCallback.builder()
                    .orderId(params.get("out_trade_no"))
                    .transactionId(params.get("trade_no"))
                    .status(status)
                    .amount(new BigDecimal(params.get("total_amount")))
                    .currency("CNY")
                    .paymentMethod(PaymentMethod.ALIPAY)
                    .buyerId(params.get("buyer_id"))
                    .buyerAccount(params.get("buyer_logon_id"))
                    .payTime(parseAlipayTime(params.get("gmt_payment")))
                    .rawCallbackData(callbackData)
                    .signatureValid(true)
                    .build();
        } catch (Exception e) {
            log.error("处理支付宝回调失败", e);
            throw new PaymentException("处理支付宝回调失败: " + e.getMessage(), e);
        }
    }

    @Override
    public boolean verifyCallback(String callbackData, String signature) {
        try {
            Map<String, String> params = parseCallbackParams(callbackData);
            return AlipaySignature.rsaCheckV1(
                    params,
                    paymentConfig.getAlipay().getAlipayPublicKey(),
                    paymentConfig.getAlipay().getCharset(),
                    paymentConfig.getAlipay().getSignType()
            );
        } catch (AlipayApiException e) {
            log.error("验证支付宝回调签名失败", e);
            return false;
        }
    }

    @Override
    public boolean closePayment(String orderId, String outTradeNo) {
        log.info("关闭支付宝订单: orderId={}", orderId);

        try {
            AlipayTradeCloseRequest alipayRequest = new AlipayTradeCloseRequest();

            AlipayTradeCloseModel model = new AlipayTradeCloseModel();
            model.setOutTradeNo(outTradeNo != null ? outTradeNo : orderId);
            alipayRequest.setBizModel(model);

            AlipayTradeCloseResponse response = alipayClient.execute(alipayRequest);

            return response.isSuccess();
        } catch (AlipayApiException e) {
            log.error("关闭支付宝订单失败", e);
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

    private PaymentResult buildQueryResult(AlipayTradeQueryResponse response) {
        PaymentStatus status = switch (response.getTradeStatus()) {
            case "TRADE_SUCCESS", "TRADE_FINISHED" -> PaymentStatus.SUCCESS;
            case "WAIT_BUYER_PAY" -> PaymentStatus.PENDING;
            case "TRADE_CLOSED" -> PaymentStatus.CANCELLED;
            default -> PaymentStatus.PENDING;
        };

        return PaymentResult.builder()
                .success(true)
                .orderId(response.getOutTradeNo())
                .transactionId(response.getTradeNo())
                .status(status)
                .amount(new BigDecimal(response.getTotalAmount()))
                .currency("CNY")
                .paymentMethod(PaymentMethod.ALIPAY)
                .buyerId(response.getBuyerUserId())
                .buyerAccount(response.getBuyerLogonId())
                .payTime(parseAlipayTime(response.getSendPayDate()))
                .build();
    }

    private String calculateTimeout(LocalDateTime expireTime) {
        long minutes = java.time.Duration.between(LocalDateTime.now(), expireTime).toMinutes();
        return minutes + "m";
    }

    private LocalDateTime parseAlipayTime(Object time) {
        if (time == null) {
            return null;
        }
        if (time instanceof java.util.Date) {
            return ((java.util.Date) time).toInstant().atZone(java.time.ZoneId.systemDefault()).toLocalDateTime();
        }
        String timeStr = time.toString();
        if (timeStr.isEmpty()) {
            return null;
        }
        return LocalDateTime.parse(timeStr, ALIPAY_TIME_FORMAT);
    }

    private Map<String, String> parseCallbackParams(String callbackData) {
        Map<String, String> params = new HashMap<>();
        String[] pairs = callbackData.split("&");
        for (String pair : pairs) {
            String[] keyValue = pair.split("=", 2);
            if (keyValue.length == 2) {
                params.put(keyValue[0], java.net.URLDecoder.decode(keyValue[1], java.nio.charset.StandardCharsets.UTF_8));
            }
        }
        return params;
    }
}
