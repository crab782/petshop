package com.petshop.integration.tool;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.Map;

@Data
public class ToolRequest {
    
    private String requestId;
    
    private String toolType;
    
    private String operation;
    
    private Long userId;
    
    private String userName;
    
    private Map<String, Object> params;
    
    private Map<String, Object> metadata;
    
    private LocalDateTime timestamp;
    
    private Integer timeout;
    
    private Integer retryCount;
    
    public ToolRequest() {
        this.timestamp = LocalDateTime.now();
        this.retryCount = 0;
        this.timeout = 30000;
    }
    
    public Object getParam(String key) {
        return params != null ? params.get(key) : null;
    }
    
    public void setParam(String key, Object value) {
        if (params == null) {
            params = new java.util.HashMap<>();
        }
        params.put(key, value);
    }
    
    public Object getMetadata(String key) {
        return metadata != null ? metadata.get(key) : null;
    }
    
    public void setMetadata(String key, Object value) {
        if (metadata == null) {
            metadata = new java.util.HashMap<>();
        }
        metadata.put(key, value);
    }
}
