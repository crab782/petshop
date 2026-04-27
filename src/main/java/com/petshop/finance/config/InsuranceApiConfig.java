package com.petshop.finance.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Data
@Configuration
@ConfigurationProperties(prefix = "finance.api.insurance")
public class InsuranceApiConfig {

    private String apiUrl;

    private String apiKey;

    private String apiSecret;

    private String merchantId;

    private Integer connectTimeout = 5000;

    private Integer readTimeout = 10000;

    private Integer maxRetries = 3;

    private Boolean enabled = true;

    private Boolean mockMode = true;
}
