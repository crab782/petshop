package com.petshop.integration.data;

import lombok.Data;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.HashMap;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DataRequest {
    
    private String requestId;
    
    private String adapterType;
    
    private String operation;
    
    private Map<String, Object> params;
    
    private LocalDateTime timestamp;
    
    private String version;
    
    private boolean forceSync;
    
    private Integer pageSize;
    
    private Integer pageNum;
    
    private String sortBy;
    
    private String sortOrder;
    
    public Map<String, Object> getParams() {
        if (params == null) {
            params = new HashMap<>();
        }
        return params;
    }
    
    public void addParam(String key, Object value) {
        getParams().put(key, value);
    }
    
    public Object getParam(String key) {
        return getParams().get(key);
    }
}
