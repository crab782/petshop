package com.petshop.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class BanStatusDTO {
    private Boolean banned;
    private Integer remainingDays;
    private String reason;
    private LocalDateTime banEnd;
}
