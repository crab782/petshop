package com.petshop.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class AuctionInfoDTO {
    private Integer productId;
    private String productName;
    private BigDecimal startingPrice;
    private BigDecimal currentPrice;
    private BigDecimal minIncrement;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private Integer bidCount;
    private String status;
    private Integer highestBidderId;
    private String highestBidderName;
    private Long timeRemainingSeconds;

    public String getStatus() {
        if (endTime == null) {
            return "not_started";
        }
        LocalDateTime now = LocalDateTime.now();
        if (now.isBefore(startTime)) {
            return "not_started";
        }
        if (now.isAfter(endTime)) {
            return "ended";
        }
        return "active";
    }

    public Long getTimeRemainingSeconds() {
        if (endTime == null) {
            return null;
        }
        LocalDateTime now = LocalDateTime.now();
        if (now.isAfter(endTime)) {
            return 0L;
        }
        return java.time.Duration.between(now, endTime).getSeconds();
    }
}
