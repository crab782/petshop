package com.petshop.integration.tool.video;

import lombok.Data;
import java.util.Map;

@Data
public class VideoEffect {
    
    private String effectId;
    
    private String effectType;
    
    private Map<String, Object> params;
    
    private Integer startTime;
    
    private Integer endTime;
}
