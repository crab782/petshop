package com.petshop.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Data
@Configuration
@ConfigurationProperties(prefix = "message")
public class MessageConfig {

    private EmailConfig email = new EmailConfig();
    private SmsConfig sms = new SmsConfig();
    private RetryConfig retry = new RetryConfig();
    private CleanupConfig cleanup = new CleanupConfig();

    @Data
    public static class EmailConfig {
        private boolean enabled = true;
        private String from = "noreply@petshop.com";
        private String fromName = "宠物服务平台";
    }

    @Data
    public static class SmsConfig {
        private boolean enabled = true;
        private String provider = "mock";
        private String accessKey;
        private String secretKey;
        private String signName = "宠物服务平台";
    }

    @Data
    public static class RetryConfig {
        private int maxRetryCount = 3;
        private int retryDelayMinutes = 5;
        private boolean enabled = true;
    }

    @Data
    public static class CleanupConfig {
        private boolean enabled = true;
        private int retentionDays = 90;
        private String cron = "0 0 2 * * ?";
    }
}
