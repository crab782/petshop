package com.petshop.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class FlashOrderDTO {
    private Integer id;
    private Integer flashSaleId;
    private Integer userId;
    private String username;
    private Integer merchantId;
    private String orderNo;
    private Integer quantity;
    private BigDecimal totalPrice;
    private BigDecimal totalAmount;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
