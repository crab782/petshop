package com.petshop.integration.tool.video;

import lombok.Data;

@Data
public class VideoAudioTrack {
    
    private String audioId;
    
    private String audioUrl;
    
    private Integer startTime;
    
    private Integer volume;
}
