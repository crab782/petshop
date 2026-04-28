package com.petshop.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Data
@Configuration
@ConfigurationProperties(prefix = "document.preview")
public class DocumentPreviewConfig {

    private Boolean enabled = true;

    private String provider = "kkfileview";

    private String kkFileViewUrl = "http://localhost:8012";

    private Integer defaultExpireMinutes = 60;

    private Integer maxFileSize = 104857600;

    private String[] allowedFormats = {"pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "txt", "jpg", "jpeg", "png", "gif", "bmp"};

    private WatermarkConfig watermark = new WatermarkConfig();

    private ThumbnailConfig thumbnail = new ThumbnailConfig();

    private CacheConfig cache = new CacheConfig();

    @Data
    public static class WatermarkConfig {
        private Boolean enabled = true;
        private String defaultText = "";
        private String defaultPosition = "center";
        private Integer defaultOpacity = 30;
        private String defaultImageUrl = "";
    }

    @Data
    public static class ThumbnailConfig {
        private Boolean enabled = true;
        private String[] resolutions = {"small", "medium", "large"};
        private Integer smallWidth = 100;
        private Integer mediumWidth = 200;
        private Integer largeWidth = 400;
    }

    @Data
    public static class CacheConfig {
        private Boolean enabled = true;
        private Integer ttlMinutes = 60;
        private Integer maxSize = 1000;
    }
}
