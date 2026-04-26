package com.petshop.integration.tool;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.Map;

@Data
public class ToolResult {
    
    private String requestId;
    
    private Boolean success;
    
    private String errorCode;
    
    private String errorMessage;
    
    private Object data;
    
    private Map<String, Object> metadata;
    
    private LocalDateTime timestamp;
    
    private Long executionTime;
    
    public ToolResult() {
        this.timestamp = LocalDateTime.now();
        this.success = false;
    }
    
    public static ToolResult success(Object data) {
        ToolResult result = new ToolResult();
        result.setSuccess(true);
        result.setData(data);
        return result;
    }
    
    public static ToolResult success(String requestId, Object data) {
        ToolResult result = success(data);
        result.setRequestId(requestId);
        return result;
    }
    
    public static ToolResult failure(String errorCode, String errorMessage) {
        ToolResult result = new ToolResult();
        result.setSuccess(false);
        result.setErrorCode(errorCode);
        result.setErrorMessage(errorMessage);
        return result;
    }
    
    public static ToolResult failure(String requestId, String errorCode, String errorMessage) {
        ToolResult result = failure(errorCode, errorMessage);
        result.setRequestId(requestId);
        return result;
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
