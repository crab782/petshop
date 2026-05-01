package com.petshop.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class MarketingChannelDTO {
    private Integer id;
    private String channelName;
    private String channelType;
    private String description;
    private BigDecimal budget;
    private BigDecimal actualCost;
    private LocalDateTime startDate;
    private LocalDateTime endDate;
    private String status;
    private BigDecimal conversionRate;
    private Integer totalClicks;
    private Integer totalConversions;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    public void setId(Integer id) {
        this.id = id;
    }
}
