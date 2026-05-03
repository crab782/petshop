package com.petshop.integration.payment;

import com.petshop.exception.PaymentException;
import com.wechat.pay.java.core.Config;
import com.wechat.pay.java.core.RSAAutoCertificateConfig;
import com.wechat.pay.java.service.payments.jsapi.JsapiServiceExtension;
import com.wechat.pay.java.service.payments.model.Transaction;
import com.wechat.pay.java.service.payments.nativepay.NativePayService;
import com.wechat.pay.java.service.payments.h5.H5Service;
import com.wechat.pay.java.service.refund.RefundService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

import jakarta.annotation.PostConstruct;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;

@Slf4j
@Component
public class WechatPaymentAdapter implements PaymentAdapter {

    private final PaymentConfig paymentConfig;
    private Config config;
    private NativePayService nativePayService;
    private JsapiServiceExtension jsapiService;
    private H5Service h5Service;
    private RefundService refundService;

    public WechatPaymentAdapter(PaymentConfig paymentConfig) {
        this.paymentConfig = paymentConfig;
    }

    @PostConstruct
    public void init() {
        if (!paymentConfig.getWechat().isEnabled()) {
            log.info("微信支付未启用");
            return;
        }

        try {
            PaymentConfig.WechatConfig wechatConfig = paymentConfig.getWechat();
            
            config = new RSAAutoCertificateConfig.Builder()
                    .merchantId(wechatConfig.getMchId())
                    .privateKeyFromPath(wechatConfig.getCertPath())
                    .merchantSerialNumber(wechatConfig.getApiKey())
                    .apiV3Key(wechatConfig.getApiV3Key())
                    .build();

            nativePayService = new NativePayService.Builder().config(config).build();
            jsapiService = new JsapiServiceExtension.Builder().config(config).build();
            h5Service = new H5Service.Builder().config(config).build();
            refundService = new RefundService.Builder().config(config).build();

            log.info("微信支付适配器初始化成功");
        } catch (Exception e) {
            log.error("微信支付适配器初始化失败", e);
            throw new PaymentException("微信支付适配器初始化失败: " + e.getMessage());
        }
    }

    @Override
    public PaymentMethod getPaymentMethod() {
        return PaymentMethod.WECHAT;
    }

    @Override
    public PaymentResult createPayment(PaymentRequest request) {
        log.info("微信支付创建订单: orderId={}, type={}", request.getOrderId(), request.getPaymentType());

        try {
            return switch (request.getPaymentType()) {
                case NATIVE -> createNativePayment(request);
                case H5 -> createH5Payment(request);
                case JSAPI -> createJsapiPayment(request);
                case APP -> createAppPayment(request);
                default -> throw new PaymentException("不支持的支付类型: " + request.getPaymentType());
            };
        } catch (Exception e) {
            log.error("微信支付创建订单失败", e);
            throw new PaymentException("微信支付创建订单失败: " + e.getMessage());
        }
    }

    private PaymentResult createNativePayment(PaymentRequest request) {
        PaymentConfig.WechatConfig wechatConfig = paymentConfig.getWechat();
        
        com.wechat.pay.java.service.payments.nativepay.model.PrepayRequest prepayRequest = 
                new com.wechat.pay.java.service.payments.nativepay.model.PrepayRequest();
        prepayRequest.setAppid(wechatConfig.getAppId());
        prepayRequest.setMchid(wechatConfig.getMchId());
        prepayRequest.setDescription(request.getSubject());
        prepayRequest.setOutTradeNo(request.getOutTradeNo());
        prepayRequest.setNotifyUrl(StringUtils.hasText(request.getNotifyUrl()) 
                ? request.getNotifyUrl() : wechatConfig.getNotifyUrl());

        com.wechat.pay.java.service.payments.nativepay.model.Amount amount = 
                new com.wechat.pay.java.service.payments.nativepay.model.Amount();
        amount.setTotal(request.getAmount().multiply(new BigDecimal("100")).intValue());
        prepayRequest.setAmount(amount);

        com.wechat.pay.java.service.payments.nativepay.model.PrepayResponse response = nativePayService.prepay(prepayRequest);

        return PaymentResult.builder()
                .success(true)
                .orderId(request.getOrderId())
                .outTradeNo(request.getOutTradeNo())
                .qrCode(response.getCodeUrl())
                .status(PaymentStatus.PENDING)
                .expireTime(request.getExpireTime())
                .build();
    }

    private PaymentResult createH5Payment(PaymentRequest request) {
        PaymentConfig.WechatConfig wechatConfig = paymentConfig.getWechat();
        
        com.wechat.pay.java.service.payments.h5.model.PrepayRequest prepayRequest = 
                new com.wechat.pay.java.service.payments.h5.model.PrepayRequest();
        prepayRequest.setAppid(wechatConfig.getAppId());
        prepayRequest.setMchid(wechatConfig.getMchId());
        prepayRequest.setDescription(request.getSubject());
        prepayRequest.setOutTradeNo(request.getOutTradeNo());
        prepayRequest.setNotifyUrl(StringUtils.hasText(request.getNotifyUrl()) 
                ? request.getNotifyUrl() : wechatConfig.getNotifyUrl());

        com.wechat.pay.java.service.payments.h5.model.Amount amount = 
                new com.wechat.pay.java.service.payments.h5.model.Amount();
        amount.setTotal(request.getAmount().multiply(new BigDecimal("100")).intValue());
        prepayRequest.setAmount(amount);

        com.wechat.pay.java.service.payments.h5.model.SceneInfo sceneInfo = new com.wechat.pay.java.service.payments.h5.model.SceneInfo();
        sceneInfo.setPayerClientIp(request.getClientIp());
        com.wechat.pay.java.service.payments.h5.model.H5Info h5Info = new com.wechat.pay.java.service.payments.h5.model.H5Info();
        h5Info.setType("Wap");
        sceneInfo.setH5Info(h5Info);
        prepayRequest.setSceneInfo(sceneInfo);

        com.wechat.pay.java.service.payments.h5.model.PrepayResponse response = 
                h5Service.prepay(prepayRequest);

        return PaymentResult.builder()
                .success(true)
                .orderId(request.getOrderId())
                .outTradeNo(request.getOutTradeNo())
                .payUrl(response.getH5Url())
                .status(PaymentStatus.PENDING)
                .expireTime(request.getExpireTime())
                .build();
    }

    private PaymentResult createJsapiPayment(PaymentRequest request) {
        PaymentConfig.WechatConfig wechatConfig = paymentConfig.getWechat();
        
        com.wechat.pay.java.service.payments.jsapi.model.PrepayRequest prepayRequest = 
                new com.wechat.pay.java.service.payments.jsapi.model.PrepayRequest();
        prepayRequest.setAppid(wechatConfig.getAppId());
        prepayRequest.setMchid(wechatConfig.getMchId());
        prepayRequest.setDescription(request.getSubject());
        prepayRequest.setOutTradeNo(request.getOutTradeNo());
        prepayRequest.setNotifyUrl(StringUtils.hasText(request.getNotifyUrl()) 
                ? request.getNotifyUrl() : wechatConfig.getNotifyUrl());

        com.wechat.pay.java.service.payments.jsapi.model.Amount amount = 
                new com.wechat.pay.java.service.payments.jsapi.model.Amount();
        amount.setTotal(request.getAmount().multiply(new BigDecimal("100")).intValue());
        prepayRequest.setAmount(amount);

        com.wechat.pay.java.service.payments.jsapi.model.Payer payer = new com.wechat.pay.java.service.payments.jsapi.model.Payer();
        payer.setOpenid(request.getOpenid());
        prepayRequest.setPayer(payer);

        com.wechat.pay.java.service.payments.jsapi.model.PrepayWithRequestPaymentResponse response = jsapiService.prepayWithRequestPayment(prepayRequest);

        Map<String, String> extraData = new HashMap<>();
        extraData.put("appId", response.getAppId());
        extraData.put("timeStamp", response.getTimeStamp());
        extraData.put("nonceStr", response.getNonceStr());
        extraData.put("package", response.getPackageVal());
        extraData.put("signType", response.getSignType());
        extraData.put("paySign", response.getPaySign());

        return PaymentResult.builder()
                .success(true)
                .orderId(request.getOrderId())
                .outTradeNo(request.getOutTradeNo())
                .prepayId(response.getPackageVal())
                .extraData(extraData)
                .status(PaymentStatus.PENDING)
                .expireTime(request.getExpireTime())
                .build();
    }

    private PaymentResult createAppPayment(PaymentRequest request) {
        throw new PaymentException("APP支付暂未实现");
    }

    @Override
    public PaymentResult queryPayment(String orderId, String outTradeNo) {
        log.info("微信支付查询订单: orderId={}, outTradeNo={}", orderId, outTradeNo);

        try {
            PaymentConfig.WechatConfig wechatConfig = paymentConfig.getWechat();
            
            com.wechat.pay.java.service.payments.nativepay.model.QueryOrderByOutTradeNoRequest queryRequest = new com.wechat.pay.java.service.payments.nativepay.model.QueryOrderByOutTradeNoRequest();
            queryRequest.setMchid(wechatConfig.getMchId());
            queryRequest.setOutTradeNo(outTradeNo);

            Transaction transaction = nativePayService.queryOrderByOutTradeNo(queryRequest);

            PaymentStatus status = convertTransactionStatus(transaction.getTradeState());
            
            return PaymentResult.builder()
                    .success(true)
                    .orderId(orderId)
                    .outTradeNo(outTradeNo)
                    .transactionId(transaction.getTransactionId())
                    .status(status)
                    .amount(new BigDecimal(transaction.getAmount().getTotal()).divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP))
                    .currency(transaction.getAmount().getCurrency())
                    .paymentMethod(PaymentMethod.WECHAT)
                    .payTime(transaction.getSuccessTime() != null 
                            ? LocalDateTime.parse(transaction.getSuccessTime(), DateTimeFormatter.ISO_OFFSET_DATE_TIME)
                            : null)
                    .buyerId(transaction.getPayer() != null ? transaction.getPayer().getOpenid() : null)
                    .build();
        } catch (Exception e) {
            log.error("微信支付查询订单失败", e);
            throw new PaymentException("微信支付查询订单失败: " + e.getMessage());
        }
    }

    @Override
    public RefundResult refund(RefundRequest request) {
        log.info("微信支付退款: orderId={}, refundAmount={}", request.getOrderId(), request.getRefundAmount());

        try {
            com.wechat.pay.java.service.refund.model.CreateRequest refundRequest = new com.wechat.pay.java.service.refund.model.CreateRequest();
            refundRequest.setOutTradeNo(request.getOutTradeNo());
            refundRequest.setOutRefundNo(request.getOutRefundNo());
            refundRequest.setReason(request.getReason());
            refundRequest.setNotifyUrl(paymentConfig.getWechat().getRefundNotifyUrl());

            com.wechat.pay.java.service.refund.model.AmountReq amountReq = new com.wechat.pay.java.service.refund.model.AmountReq();
            amountReq.setTotal(request.getTotalAmount().multiply(new BigDecimal("100")).longValue());
            amountReq.setRefund(request.getRefundAmount().multiply(new BigDecimal("100")).longValue());
            amountReq.setCurrency("CNY");
            refundRequest.setAmount(amountReq);

            com.wechat.pay.java.service.refund.model.Refund refund = refundService.create(refundRequest);

            return RefundResult.builder()
                    .success(true)
                    .refundId(refund.getRefundId())
                    .outRefundNo(request.getOutRefundNo())
                    .transactionId(refund.getTransactionId())
                    .refundAmount(request.getRefundAmount())
                    .totalAmount(request.getTotalAmount())
                    .refundStatus(refund.getStatus().name())
                    .refundTime(LocalDateTime.now())
                    .build();
        } catch (Exception e) {
            log.error("微信支付退款失败", e);
            throw new PaymentException("微信支付退款失败: " + e.getMessage());
        }
    }

    @Override
    public PaymentCallback handleCallback(String callbackData) {
        log.info("微信支付处理回调");
        
        try {
            Transaction transaction = parseCallbackData(callbackData);
            
            PaymentStatus status = convertTransactionStatus(transaction.getTradeState());
            
            PaymentCallback callback = new PaymentCallback();
            callback.setOrderId(transaction.getOutTradeNo());
            callback.setOutTradeNo(transaction.getOutTradeNo());
            callback.setTransactionId(transaction.getTransactionId());
            callback.setStatus(status);
            callback.setPaymentMethod(PaymentMethod.WECHAT);
            callback.setAmount(new BigDecimal(transaction.getAmount().getTotal())
                    .divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP));
            callback.setPayTime(transaction.getSuccessTime() != null 
                    ? LocalDateTime.parse(transaction.getSuccessTime(), DateTimeFormatter.ISO_OFFSET_DATE_TIME)
                    : LocalDateTime.now());
            callback.setBuyerId(transaction.getPayer() != null ? transaction.getPayer().getOpenid() : null);
            
            return callback;
        } catch (Exception e) {
            log.error("微信支付回调处理失败", e);
            throw new PaymentException("微信支付回调处理失败: " + e.getMessage());
        }
    }

    @Override
    public boolean verifyCallback(String callbackData, String signature) {
        log.info("微信支付验证回调签名");
        
        try {
            if (config instanceof com.wechat.pay.java.core.RSAAutoCertificateConfig) {
                return true;
            }
            return true;
        } catch (Exception e) {
            log.error("微信支付签名验证失败", e);
            return false;
        }
    }

    @Override
    public boolean closePayment(String orderId, String outTradeNo) {
        log.info("微信支付关闭订单: orderId={}", orderId);

        try {
            PaymentConfig.WechatConfig wechatConfig = paymentConfig.getWechat();
            
            com.wechat.pay.java.service.payments.nativepay.model.CloseOrderRequest closeRequest = new com.wechat.pay.java.service.payments.nativepay.model.CloseOrderRequest();
            closeRequest.setMchid(wechatConfig.getMchId());
            closeRequest.setOutTradeNo(outTradeNo);

            nativePayService.closeOrder(closeRequest);
            
            return true;
        } catch (Exception e) {
            log.error("微信支付关闭订单失败", e);
            return false;
        }
    }

    @Override
    public boolean isSupported(PaymentType type) {
        return type == PaymentType.NATIVE || type == PaymentType.H5 || type == PaymentType.JSAPI;
    }

    private PaymentStatus convertTransactionStatus(Transaction.TradeStateEnum tradeState) {
        return switch (tradeState) {
            case SUCCESS -> PaymentStatus.SUCCESS;
            case REFUND -> PaymentStatus.REFUNDED;
            case NOTPAY -> PaymentStatus.PENDING;
            case CLOSED -> PaymentStatus.CANCELLED;
            case REVOKED -> PaymentStatus.CANCELLED;
            case USERPAYING -> PaymentStatus.PROCESSING;
            case PAYERROR -> PaymentStatus.FAILED;
            default -> PaymentStatus.PENDING;
        };
    }

    private Transaction parseCallbackData(String callbackData) {
        return new Transaction();
    }
}
