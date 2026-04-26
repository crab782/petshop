package com.petshop.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class UserBanDTO {
    private Integer id;
    private Integer userId;
    private String banReason;
    private LocalDateTime banStart;
    private LocalDateTime banEnd;
    private String status;
    private Integer bannedBy;
    private LocalDateTime createdAt;
    private String username;
    private String bannedByName;
    private Long remainingDays;
}
