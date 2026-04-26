package com.petshop.integration.tool.video;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Data
public class VideoProject {
    
    private String projectId;
    
    private String projectName;
    
    private Long createdBy;
    
    private LocalDateTime createdAt;
    
    private LocalDateTime lastModified;
    
    private String status;
    
    private List<VideoClip> clips = new ArrayList<>();
    
    private List<VideoEffect> effects = new ArrayList<>();
    
    private List<VideoFilter> filters = new ArrayList<>();
    
    private List<VideoTextOverlay> textOverlays = new ArrayList<>();
    
    private List<VideoAudioTrack> audioTracks = new ArrayList<>();
}
