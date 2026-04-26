package com.petshop.dto;

import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class ExpiryStatusDTO {
    private Integer productId;
    private String productName;
    private LocalDate expiryDate;
    private Boolean isNearExpiry;
    private Long daysUntilExpiry;
    private String status;

    public String getStatus() {
        if (daysUntilExpiry == null) {
            return "no_expiry";
        }
        if (daysUntilExpiry < 0) {
            return "expired";
        }
        if (daysUntilExpiry < 180) {
            return "near_expiry";
        }
        return "normal";
    }
}
