package com.petshop.bi.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Data
@Component
@ConfigurationProperties(prefix = "bi.push")
public class BiPushProperties {

    private long metricsInterval = 5000;
    
    private long regionDataInterval = 10000;
    
    private long rankingInterval = 30000;
    
    private int maxConnections = 500;
    
    private long heartbeatTimeout = 60000;
    
    private int maxMessagesPerSecond = 10;
    
    private boolean enabled = true;
}
