package com.petshop.integration.payment;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Data
@Component
@ConfigurationProperties(prefix = "integration.payment")
public class PaymentConfig {

    private WechatConfig wechat = new WechatConfig();
    private AlipayConfig alipay = new AlipayConfig();
    private UnionPayConfig unionpay = new UnionPayConfig();
    private ApplePayConfig applepay = new ApplePayConfig();
    private GooglePayConfig googlepay = new GooglePayConfig();

    @Data
    public static class WechatConfig {
        private boolean enabled = false;
        private String appId;
        private String mchId;
        private String apiKey;
        private String apiV3Key;
        private String certPath;
        private String notifyUrl;
        private String refundNotifyUrl;
        private Integer connectTimeout = 5000;
        private Integer readTimeout = 10000;

        public boolean isEnabled() {
            return enabled;
        }
    }

    @Data
    public static class AlipayConfig {
        private boolean enabled = false;
        private String appId;
        private String privateKey;
        private String publicKey;
        private String alipayPublicKey;
        private String gatewayUrl = "https://openapi.alipay.com/gateway.do";
        private String notifyUrl;
        private String returnUrl;
        private String signType = "RSA2";
        private String charset = "UTF-8";
        private Integer connectTimeout = 5000;
        private Integer readTimeout = 10000;

        public boolean isEnabled() {
            return enabled;
        }
    }

    @Data
    public static class UnionPayConfig {
        private boolean enabled = false;
        private String merchantId;
        private String certPath;
        private String certPassword;
        private String gatewayUrl = "https://gateway.95516.com";
        private String notifyUrl;
        private String returnUrl;
        private Integer connectTimeout = 5000;
        private Integer readTimeout = 10000;

        public boolean isEnabled() {
            return enabled;
        }

        public String getMerchantId() {
            return merchantId;
        }

        public String getCertPath() {
            return certPath;
        }

        public String getCertPassword() {
            return certPassword;
        }

        public String getGatewayUrl() {
            return gatewayUrl;
        }

        public String getNotifyUrl() {
            return notifyUrl;
        }

        public String getReturnUrl() {
            return returnUrl;
        }

        public Integer getConnectTimeout() {
            return connectTimeout;
        }

        public Integer getReadTimeout() {
            return readTimeout;
        }
    }

    @Data
    public static class ApplePayConfig {
        private boolean enabled = false;
        private String merchantId;
        private String certPath;
        private String keyPath;
        private String notifyUrl;
        private Integer connectTimeout = 5000;
        private Integer readTimeout = 10000;

        public boolean isEnabled() {
            return enabled;
        }
    }

    @Data
    public static class GooglePayConfig {
        private boolean enabled = false;
        private String merchantId;
        private String merchantName;
        private String gateway;
        private String gatewayMerchantId;
        private String notifyUrl;
        private Integer connectTimeout = 5000;
        private Integer readTimeout = 10000;

        public boolean isEnabled() {
            return enabled;
        }
    }

    public UnionPayConfig getUnionpay() {
        return unionpay;
    }

    public boolean isPaymentEnabled(PaymentMethod method) {
        return switch (method) {
            case WECHAT -> wechat.isEnabled();
            case ALIPAY -> alipay.isEnabled();
            case UNIONPAY -> unionpay.isEnabled();
            case APPLEPAY -> applepay.isEnabled();
            case GOOGLEPAY -> googlepay.isEnabled();
        };
    }
}
