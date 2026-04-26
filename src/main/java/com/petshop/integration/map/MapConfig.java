package com.petshop.integration.map;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Data
@Component
@ConfigurationProperties(prefix = "integration.map")
public class MapConfig {
    
    private AmapConfig amap = new AmapConfig();
    private BaiduConfig baidu = new BaiduConfig();
    private String defaultProvider = "amap";
    private boolean cacheEnabled = true;
    private int cacheExpireSeconds = 86400;
    
    @Data
    public static class AmapConfig {
        private boolean enabled = false;
        private String key;
        private String secret;
        private String baseUrl = "https://restapi.amap.com/v3";
    }
    
    @Data
    public static class BaiduConfig {
        private boolean enabled = false;
        private String ak;
        private String baseUrl = "https://api.map.baidu.com";
    }
    
    public boolean isProviderEnabled(String provider) {
        if ("amap".equalsIgnoreCase(provider)) {
            return amap != null && amap.isEnabled() && amap.getKey() != null;
        } else if ("baidu".equalsIgnoreCase(provider)) {
            return baidu != null && baidu.isEnabled() && baidu.getAk() != null;
        }
        return false;
    }
}
