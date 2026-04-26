package com.petshop.integration.data;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;
import org.springframework.context.annotation.Configuration;

@Data
@Component
@Configuration
@ConfigurationProperties(prefix = "integration.data")
public class DataConfig {
    
    private BreedConfig breed = new BreedConfig();
    
    private MedicalConfig medical = new MedicalConfig();
    
    private IndustryConfig industry = new IndustryConfig();
    
    private CacheConfig cache = new CacheConfig();
    
    private SyncConfig sync = new SyncConfig();
    
    @Data
    public static class BreedConfig {
        private boolean enabled = true;
        private String apiUrl;
        private String apiKey;
        private Integer timeout = 5000;
        private Integer retryCount = 3;
    }
    
    @Data
    public static class MedicalConfig {
        private boolean enabled = true;
        private String apiUrl;
        private String apiKey;
        private Integer timeout = 5000;
        private Integer retryCount = 3;
    }
    
    @Data
    public static class IndustryConfig {
        private boolean enabled = true;
        private String apiUrl;
        private String apiKey;
        private Integer timeout = 5000;
        private Integer retryCount = 3;
    }
    
    @Data
    public static class CacheConfig {
        private boolean enabled = true;
        private Long ttl = 3600L;
        private Integer maxSize = 1000;
    }
    
    @Data
    public static class SyncConfig {
        private boolean enabled = true;
        private String cron = "0 0 2 * * ?";
        private Integer batchSize = 100;
        private boolean incremental = true;
    }
}
