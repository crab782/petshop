package com.petshop.finance.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Data
@Configuration
@ConfigurationProperties(prefix = "finance.api.installment")
public class InstallmentApiConfig {

    private HuabeiConfig huabei = new HuabeiConfig();

    private CreditCardConfig creditCard = new CreditCardConfig();

    private Integer connectTimeout = 5000;

    private Integer readTimeout = 10000;

    private Integer maxRetries = 3;

    private Boolean enabled = true;

    private Boolean mockMode = true;

    @Data
    public static class HuabeiConfig {

        private String apiUrl;

        private String appId;

        private String appSecret;

        private String merchantId;

        private Boolean enabled = true;
    }

    @Data
    public static class CreditCardConfig {

        private String apiUrl;

        private String apiKey;

        private String apiSecret;

        private String merchantId;

        private Boolean enabled = true;
    }
}
