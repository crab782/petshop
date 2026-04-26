package com.petshop.dto;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class ChannelStatsDTO {
    private Integer channelId;
    private String channelName;
    private String channelType;
    private BigDecimal budget;
    private BigDecimal actualCost;
    private BigDecimal costPerClick;
    private BigDecimal costPerConversion;
    private Integer totalClicks;
    private Integer totalConversions;
    private BigDecimal conversionRate;
    private BigDecimal roi;
}
