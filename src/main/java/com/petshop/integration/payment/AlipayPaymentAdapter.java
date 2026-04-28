package com.petshop.integration.payment;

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
public class AlipayPaymentAdapter implements PaymentAdapter {

    private final PaymentConfig paymentConfig;
    private AlipayClient alipayClient;

    public AlipayPaymentAdapter(PaymentConfig paymentConfig) {
        this.paymentConfig = paymentConfig;
    }

    @PostConstruct
    public void init() {
        if (!paymentConfig.getAlipay().isEnabled()) {
            log.info("支付宝支付未启用");
            return;
        }

        try {
            PaymentConfig.AlipayConfig alipayConfig = paymentConfig.getAlipay();
            
            alipayClient = new DefaultAlipayClient(
                    alipayConfig.getGatewayUrl(),
                    alipayConfig.getAppId(),
                    alipayConfig.getPrivateKey(),
                    "json",
                    alipayConfig.getCharset(),
                    alipayConfig.getAlipayPublicKey(),
                    alipayConfig.getSignType()
            );

            log.info("支付宝支付适配器初始化成功");
        } catch (Exception e) {
            log.error("支付宝支付适配器初始化失败", e);
            throw new PaymentException("支付宝支付适配器初始化失败: " + e.getMessage());
        }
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
                case NATIVE -> createPrecreatePayment(request);
                case H5 -> createWapPayment(request);
                case JSAPI -> createJsapiPayment(request);
                case APP -> createAppPayment(request);
                default -> throw new PaymentException("不支持的支付类型: " + request.getPaymentType());
            };
        } catch (Exception e) {
            log.error("支付宝创建订单失败", e);
            throw new PaymentException("支付宝创建订单失败: " + e.getMessage());
        }
    }

    private PaymentResult createPrecreatePayment(PaymentRequest request) throws AlipayApiException {
        PaymentConfig.AlipayConfig alipayConfig = paymentConfig.getAlipay();
        
        AlipayTradePrecreateRequest alipayRequest = new AlipayTradePrecreateRequest();
        alipayRequest.setNotifyUrl(StringUtils.hasText(request.getNotifyUrl()) 
                ? request.getNotifyUrl() : alipayConfig.getNotifyUrl());

        AlipayTradePrecreateModel model = new AlipayTradePrecreateModel();
        model.setOutTradeNo(request.getOutTradeNo());
        model.setTotalAmount(request.getAmount().setScale(2, BigDecimal.ROUND_HALF_UP).toString());
        model.setSubject(request.getSubject());
        model.setBody(request.getBody());
        alipayRequest.setBizModel(model);

        AlipayTradePrecreateResponse response = alipayClient.execute(alipayRequest);

        if (!response.isSuccess()) {
            throw new PaymentException("支付宝扫码支付创建失败: " + response.getSubMsg());
        }

        return PaymentResult.builder()
                .success(true)
                .orderId(request.getOrderId())
                .outTradeNo(request.getOutTradeNo())
                .qrCode(response.getQrCode())
                .status(PaymentStatus.PENDING)
                .expireTime(request.getExpireTime())
                .build();
    }

    private PaymentResult createWapPayment(PaymentRequest request) throws AlipayApiException {
        PaymentConfig.AlipayConfig alipayConfig = paymentConfig.getAlipay();
        
        AlipayTradeWapPayRequest alipayRequest = new AlipayTradeWapPayRequest();
        alipayRequest.setNotifyUrl(StringUtils.hasText(request.getNotifyUrl()) 
                ? request.getNotifyUrl() : alipayConfig.getNotifyUrl());
        alipayRequest.setReturnUrl(StringUtils.hasText(request.getReturnUrl()) 
                ? request.getReturnUrl() : alipayConfig.getReturnUrl());

        AlipayTradeWapPayModel model = new AlipayTradeWapPayModel();
        model.setOutTradeNo(request.getOutTradeNo());
        model.setTotalAmount(request.getAmount().setScale(2, BigDecimal.ROUND_HALF_UP).toString());
        model.setSubject(request.getSubject());
        model.setBody(request.getBody());
        model.setProductCode("QUICK_WAP_WAY");
        alipayRequest.setBizModel(model);

        AlipayTradeWapPayResponse response = alipayClient.pageExecute(alipayRequest);

        if (!response.isSuccess()) {
            throw new PaymentException("支付宝H5支付创建失败: " + response.getSubMsg());
        }

        return PaymentResult.builder()
                .success(true)
                .orderId(request.getOrderId())
                .outTradeNo(request.getOutTradeNo())
                .payUrl(response.getBody())
                .status(PaymentStatus.PENDING)
                .expireTime(request.getExpireTime())
                .build();
    }

    private PaymentResult createJsapiPayment(PaymentRequest request) throws AlipayApiException {
        PaymentConfig.AlipayConfig alipayConfig = paymentConfig.getAlipay();
        
        AlipayTradeCreateRequest alipayRequest = new AlipayTradeCreateRequest();
        alipayRequest.setNotifyUrl(StringUtils.hasText(request.getNotifyUrl()) 
                ? request.getNotifyUrl() : alipayConfig.getNotifyUrl());

        AlipayTradeCreateModel model = new AlipayTradeCreateModel();
        model.setOutTradeNo(request.getOutTradeNo());
        model.setTotalAmount(request.getAmount().setScale(2, BigDecimal.ROUND_HALF_UP).toString());
        model.setSubject(request.getSubject());
        model.setBody(request.getBody());
        model.setBuyerId(request.getOpenid());
        alipayRequest.setBizModel(model);

        AlipayTradeCreateResponse response = alipayClient.execute(alipayRequest);

        if (!response.isSuccess()) {
            throw new PaymentException("支付宝小程序支付创建失败: " + response.getSubMsg());
        }

        Map<String, String> extraData = new HashMap<>();
        extraData.put("tradeNo", response.getTradeNo());

        return PaymentResult.builder()
                .success(true)
                .orderId(request.getOrderId())
                .outTradeNo(request.getOutTradeNo())
                .transactionId(response.getTradeNo())
                .extraData(extraData)
                .status(PaymentStatus.PENDING)
                .expireTime(request.getExpireTime())
                .build();
    }

    private PaymentResult createAppPayment(PaymentRequest request) throws AlipayApiException {
        PaymentConfig.AlipayConfig alipayConfig = paymentConfig.getAlipay();
        
        AlipayTradeAppPayRequest alipayRequest = new AlipayTradeAppPayRequest();
        alipayRequest.setNotifyUrl(StringUtils.hasText(request.getNotifyUrl()) 
                ? request.getNotifyUrl() : alipayConfig.getNotifyUrl());

        AlipayTradeAppPayModel model = new AlipayTradeAppPayModel();
        model.setOutTradeNo(request.getOutTradeNo());
        model.setTotalAmount(request.getAmount().setScale(2, BigDecimal.ROUND_HALF_UP).toString());
        model.setSubject(request.getSubject());
        model.setBody(request.getBody());
        model.setProductCode("QUICK_MSECURITY_PAY");
        alipayRequest.setBizModel(model);

        AlipayTradeAppPayResponse response = alipayClient.sdkExecute(alipayRequest);

        if (!response.isSuccess()) {
            throw new PaymentException("支付宝APP支付创建失败: " + response.getSubMsg());
        }

        Map<String, String> extraData = new HashMap<>();
        extraData.put("orderString", response.getBody());

        return PaymentResult.builder()
                .success(true)
                .orderId(request.getOrderId())
                .outTradeNo(request.getOutTradeNo())
                .extraData(extraData)
                .status(PaymentStatus.PENDING)
                .expireTime(request.getExpireTime())
                .build();
    }

    @Override
    public PaymentResult queryPayment(String orderId, String outTradeNo) {
        log.info("支付宝查询订单: orderId={}, outTradeNo={}", orderId, outTradeNo);

        try {
            AlipayTradeQueryRequest alipayRequest = new AlipayTradeQueryRequest();

            AlipayTradeQueryModel model = new AlipayTradeQueryModel();
            model.setOutTradeNo(outTradeNo);
            alipayRequest.setBizModel(model);

            AlipayTradeQueryResponse response = alipayClient.execute(alipayRequest);

            if (!response.isSuccess()) {
                throw new PaymentException("支付宝查询订单失败: " + response.getSubMsg());
            }

            PaymentStatus status = convertTradeStatus(response.getTradeStatus());

            return PaymentResult.builder()
                    .success(true)
                    .orderId(orderId)
                    .outTradeNo(outTradeNo)
                    .transactionId(response.getTradeNo())
                    .status(status)
                    .amount(new BigDecimal(response.getTotalAmount()))
                    .currency("CNY")
                    .paymentMethod(PaymentMethod.ALIPAY)
                    .payTime(response.getSendPayDate() != null 
                            ? LocalDateTime.parse(response.getSendPayDate(), DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"))
                            : null)
                    .buyerId(response.getBuyerUserId())
                    .buyerAccount(response.getBuyerLogonId())
                    .build();
        } catch (Exception e) {
            log.error("支付宝查询订单失败", e);
            throw new PaymentException("支付宝查询订单失败: " + e.getMessage());
        }
    }

    @Override
    public RefundResult refund(RefundRequest request) {
        log.info("支付宝退款: orderId={}, refundAmount={}", request.getOrderId(), request.getRefundAmount());

        try {
            PaymentConfig.AlipayConfig alipayConfig = paymentConfig.getAlipay();
            
            AlipayTradeRefundRequest alipayRequest = new AlipayTradeRefundRequest();

            AlipayTradeRefundModel model = new AlipayTradeRefundModel();
            model.setOutTradeNo(request.getOutTradeNo());
            model.setRefundAmount(request.getRefundAmount().setScale(2, BigDecimal.ROUND_HALF_UP).toString());
            model.setRefundReason(request.getReason());
            model.setOutRequestNo(request.getOutRefundNo());
            alipayRequest.setBizModel(model);

            AlipayTradeRefundResponse response = alipayClient.execute(alipayRequest);

            if (!response.isSuccess()) {
                throw new PaymentException("支付宝退款失败: " + response.getSubMsg());
            }

            return RefundResult.builder()
                    .success(true)
                    .refundId(response.getTradeNo())
                    .outRefundNo(request.getOutRefundNo())
                    .transactionId(response.getTradeNo())
                    .refundAmount(request.getRefundAmount())
                    .totalAmount(request.getTotalAmount())
                    .refundStatus("SUCCESS")
                    .refundTime(LocalDateTime.now())
                    .build();
        } catch (Exception e) {
            log.error("支付宝退款失败", e);
            throw new PaymentException("支付宝退款失败: " + e.getMessage());
        }
    }

    @Override
    public PaymentCallback handleCallback(String callbackData) {
        log.info("支付宝处理回调");
        
        try {
            Map<String, String> params = parseCallbackParams(callbackData);
            
            String tradeStatus = params.get("trade_status");
            PaymentStatus status = convertTradeStatus(tradeStatus);
            
            PaymentCallback callback = new PaymentCallback();
            callback.setOrderId(params.get("out_trade_no"));
            callback.setOutTradeNo(params.get("out_trade_no"));
            callback.setTransactionId(params.get("trade_no"));
            callback.setStatus(status);
            callback.setPaymentMethod(PaymentMethod.ALIPAY);
            callback.setAmount(new BigDecimal(params.get("total_amount")));
            callback.setPayTime(LocalDateTime.parse(params.get("gmt_payment"), 
                    DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));
            callback.setBuyerId(params.get("buyer_id"));
            
            return callback;
        } catch (Exception e) {
            log.error("支付宝回调处理失败", e);
            throw new PaymentException("支付宝回调处理失败: " + e.getMessage());
        }
    }

    @Override
    public boolean verifyCallback(String callbackData, String signature) {
        log.info("支付宝验证回调签名");
        
        try {
            PaymentConfig.AlipayConfig alipayConfig = paymentConfig.getAlipay();
            Map<String, String> params = parseCallbackParams(callbackData);
            
            return AlipaySignature.rsaCheckV1(
                    params,
                    alipayConfig.getAlipayPublicKey(),
                    alipayConfig.getCharset(),
                    alipayConfig.getSignType()
            );
        } catch (Exception e) {
            log.error("支付宝签名验证失败", e);
            return false;
        }
    }

    @Override
    public boolean closePayment(String orderId, String outTradeNo) {
        log.info("支付宝关闭订单: orderId={}", orderId);

        try {
            AlipayTradeCloseRequest alipayRequest = new AlipayTradeCloseRequest();

            AlipayTradeCloseModel model = new AlipayTradeCloseModel();
            model.setOutTradeNo(outTradeNo);
            alipayRequest.setBizModel(model);

            AlipayTradeCloseResponse response = alipayClient.execute(alipayRequest);

            return response.isSuccess();
        } catch (Exception e) {
            log.error("支付宝关闭订单失败", e);
            return false;
        }
    }

    @Override
    public boolean isSupported(PaymentType type) {
        return type == PaymentType.NATIVE || type == PaymentType.H5 || type == PaymentType.JSAPI || type == PaymentType.APP;
    }

    private PaymentStatus convertTradeStatus(String tradeStatus) {
        if (tradeStatus == null) {
            return PaymentStatus.PENDING;
        }
        
        return switch (tradeStatus) {
            case "TRADE_SUCCESS", "TRADE_FINISHED" -> PaymentStatus.SUCCESS;
            case "WAIT_BUYER_PAY" -> PaymentStatus.PENDING;
            case "TRADE_CLOSED" -> PaymentStatus.CANCELLED;
            default -> PaymentStatus.PENDING;
        };
    }

    private Map<String, String> parseCallbackParams(String callbackData) {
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
}
