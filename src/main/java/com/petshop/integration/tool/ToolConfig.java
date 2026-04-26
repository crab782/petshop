package com.petshop.integration.tool;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;
import java.util.HashMap;
import java.util.Map;

@Data
@Component
@ConfigurationProperties(prefix = "integration.tool")
public class ToolConfig {
    
    private EditorConfig editor = new EditorConfig();
    
    private CollaborationConfig collaboration = new CollaborationConfig();
    
    private VideoConfig video = new VideoConfig();
    
    private Map<String, Object> custom = new HashMap<>();
    
    @Data
    public static class EditorConfig {
        private Boolean enabled = true;
        private String provider = "default";
        private String apiKey;
        private String apiSecret;
        private String endpoint;
        private Integer timeout = 30000;
        private Integer maxFileSize = 10485760;
        private String[] allowedFormats = {"doc", "docx", "pdf", "txt", "jpg", "png"};
    }
    
    @Data
    public static class CollaborationConfig {
        private Boolean enabled = true;
        private String provider = "default";
        private String apiKey;
        private String apiSecret;
        private String endpoint;
        private Integer timeout = 30000;
        private Integer maxParticipants = 50;
        private Integer sessionTimeout = 3600;
    }
    
    @Data
    public static class VideoConfig {
        private Boolean enabled = true;
        private String provider = "default";
        private String apiKey;
        private String apiSecret;
        private String endpoint;
        private Integer timeout = 60000;
        private Integer maxFileSize = 524288000;
        private String[] allowedFormats = {"mp4", "avi", "mov", "mkv"};
        private Integer maxDuration = 3600;
    }
    
    public boolean isToolEnabled(String toolType) {
        switch (toolType.toLowerCase()) {
            case "editor":
                return editor.getEnabled();
            case "collaboration":
                return collaboration.getEnabled();
            case "video":
                return video.getEnabled();
            default:
                return false;
        }
    }
    
    public String getApiKey(String toolType) {
        switch (toolType.toLowerCase()) {
            case "editor":
                return editor.getApiKey();
            case "collaboration":
                return collaboration.getApiKey();
            case "video":
                return video.getApiKey();
            default:
                return null;
        }
    }
}
