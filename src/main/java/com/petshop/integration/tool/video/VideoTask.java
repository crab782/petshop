package com.petshop.integration.tool.video;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class VideoTask {
    
    private String taskId;
    
    private String projectId;
    
    private String taskType;
    
    private String status;
    
    private Integer progress;
    
    private String resultUrl;
    
    private String errorMessage;
    
    private Long createdBy;
    
    private LocalDateTime createdAt;
    
    private LocalDateTime completedAt;
}
