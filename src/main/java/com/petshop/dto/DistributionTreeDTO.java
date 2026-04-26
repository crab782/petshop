package com.petshop.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
public class DistributionTreeDTO {
    private Integer userId;
    private String username;
    private Integer level;
    private BigDecimal totalSales;
    private BigDecimal totalCommission;
    private List<DistributionTreeDTO> children;
}
