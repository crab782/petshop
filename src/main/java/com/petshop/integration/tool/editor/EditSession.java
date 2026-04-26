package com.petshop.integration.tool.editor;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.Map;

@Data
public class EditSession {
    
    private String sessionId;
    
    private String documentType;
    
    private String title;
    
    private String content;
    
    private String imageUrl;
    
    private Integer width;
    
    private Integer height;
    
    private Map<String, Object> filters;
    
    private Long createdBy;
    
    private LocalDateTime createdAt;
    
    private LocalDateTime lastModified;
}
