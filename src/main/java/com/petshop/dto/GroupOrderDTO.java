package com.petshop.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class GroupOrderDTO {
    private Integer id;
    private Integer groupId;
    private Integer userId;
    private String username;
    private Integer merchantId;
    String orderNo;
    private Integer quantity;
    private BigDecimal totalPrice;
    private String status;
    private Boolean isLeader;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
