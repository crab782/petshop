package com.petshop.integration.tool.collaboration;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class CollaborationHistory {
    
    private String sessionId;
    
    private String operation;
    
    private Long userId;
    
    private LocalDateTime timestamp;
    
    private String previousContent;
    
    private String newContent;
    
    private String details;
}
