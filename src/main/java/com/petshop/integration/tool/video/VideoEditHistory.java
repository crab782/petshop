package com.petshop.integration.tool.video;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class VideoEditHistory {
    
    private String projectId;
    
    private String operation;
    
    private Long userId;
    
    private LocalDateTime timestamp;
    
    private String details;
}
