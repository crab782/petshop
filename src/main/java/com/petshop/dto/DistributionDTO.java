package com.petshop.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class DistributionDTO {
    private Integer id;
    private Integer userId;
    private String username;
    private Integer parentId;
    private String parentName;
    private Integer level;
    private BigDecimal totalSales;
    private BigDecimal totalCommission;
    private BigDecimal withdrawnCommission;
    private BigDecimal availableCommission;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
