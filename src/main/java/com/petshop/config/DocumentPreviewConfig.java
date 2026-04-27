package com.petshop.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Data
@Configuration
@ConfigurationProperties(prefix = "document.preview")
public class DocumentPreviewConfig {

    private boolean enabled = true;

    private String provider = "kkfileview";

    private String kkFileViewUrl = "http://localhost:8012";

    private String onlyOfficeUrl = "http://localhost:8083";

    private int connectTimeout = 30000;

    private int readTimeout = 60000;

    private int maxFileSize = 104857600;

    private String[] allowedFormats = {
        "pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx",
        "txt", "md", "jpg", "jpeg", "png", "gif", "bmp"
    };

    private WatermarkConfig watermark = new WatermarkConfig();

    private CacheConfig cache = new CacheConfig();

    private SecurityConfig security = new SecurityConfig();

    @Data
    public static class WatermarkConfig {
        private boolean enabled = true;
        private String text = "";
        private String fontSize = "18";
        private String fontColor = "black";
        private String transparency = "0.3";
        private int width = 180;
        private int height = 120;
        private int angle = -20;
    }

    @Data
    public static class CacheConfig {
        private boolean enabled = true;
        private long ttlSeconds = 3600;
        private int maxSize = 1000;
    }

    @Data
    public static class SecurityConfig {
        private boolean preventDownload = true;
        private boolean preventPrint = false;
        private int linkExpireMinutes = 60;
        private boolean recordAccess = true;
    }

    public boolean isFormatAllowed(String format) {
        if (format == null) {
            return false;
        }
        String lowerFormat = format.toLowerCase();
        for (String allowed : allowedFormats) {
            if (allowed.equalsIgnoreCase(lowerFormat)) {
                return true;
            }
        }
        return false;
    }
}
