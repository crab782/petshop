package com.petshop.integration.logistics;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;
import java.util.HashMap;
import java.util.Map;

@Data
@Component
@ConfigurationProperties(prefix = "integration.logistics")
public class LogisticsConfig {

    private Map<String, ProviderConfig> providers = new HashMap<>();

    private SFConfig sf = new SFConfig();
    private JDConfig jd = new JDConfig();
    private ZTOConfig zto = new ZTOConfig();
    private YTOConfig yto = new YTOConfig();

    @Data
    public static class ProviderConfig {
        private Boolean enabled = false;
        private Integer retryTimes = 3;
        private Integer timeout = 30000;
        private String apiUrl;
    }

    @Data
    public static class SFConfig extends ProviderConfig {
        private String partnerId;
        private String checkWord;
        private String custId;
        private Integer monthlyCard;
    }

    @Data
    public static class JDConfig extends ProviderConfig {
        private String appKey;
        private String appSecret;
        private String customerId;
        private String siteCode;
    }

    @Data
    public static class ZTOConfig extends ProviderConfig {
        private String companyId;
        private String apiKey;
        private String secret;
    }

    @Data
    public static class YTOConfig extends ProviderConfig {
        private String userId;
        private String password;
        private String clientCode;
    }

    public boolean isProviderEnabled(String providerCode) {
        switch (providerCode.toUpperCase()) {
            case "SF":
                return sf.getEnabled() != null && sf.getEnabled();
            case "JD":
                return jd.getEnabled() != null && jd.getEnabled();
            case "ZTO":
                return zto.getEnabled() != null && zto.getEnabled();
            case "YTO":
                return yto.getEnabled() != null && yto.getEnabled();
            default:
                return false;
        }
    }
}
