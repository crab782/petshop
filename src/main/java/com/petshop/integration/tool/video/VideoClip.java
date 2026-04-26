package com.petshop.integration.tool.video;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class VideoClip {
    
    private String clipId;
    
    private String fileName;
    
    private String fileUrl;
    
    private Long fileSize;
    
    private Integer duration;
    
    private Integer startTime;
    
    private Integer endTime;
    
    private Integer order;
    
    private Long uploadedBy;
    
    private LocalDateTime uploadedAt;
    
    private String status;
}
