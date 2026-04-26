package com.petshop.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class WithdrawalDTO {
    private Integer id;
    private Integer userId;
    private String username;
    private BigDecimal amount;
    private String bankName;
    private String bankAccount;
    private String accountHolder;
    private String status;
    private String remark;
    private Integer processedBy;
    private String processorName;
    private LocalDateTime processedAt;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
