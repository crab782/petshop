package com.petshop.integration.tool.video;

import lombok.Data;
import java.util.Map;

@Data
public class VideoTextOverlay {
    
    private String textId;
    
    private String text;
    
    private Integer startTime;
    
    private Integer endTime;
    
    private Map<String, Object> style;
}
