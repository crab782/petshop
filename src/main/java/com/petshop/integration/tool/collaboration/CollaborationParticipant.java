package com.petshop.integration.tool.collaboration;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class CollaborationParticipant {
    
    private Long userId;
    
    private String userName;
    
    private String role;
    
    private LocalDateTime joinedAt;
    
    private LocalDateTime lastActive;
    
    private Boolean online;
    
    private String cursor;
    
    private String selection;
}
