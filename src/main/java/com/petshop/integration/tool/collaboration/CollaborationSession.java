package com.petshop.integration.tool.collaboration;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Data
public class CollaborationSession {
    
    private String sessionId;
    
    private String documentTitle;
    
    private String content;
    
    private Long createdBy;
    
    private LocalDateTime createdAt;
    
    private LocalDateTime lastModified;
    
    private String status;
    
    private Map<Long, CollaborationParticipant> participants = new HashMap<>();
}
