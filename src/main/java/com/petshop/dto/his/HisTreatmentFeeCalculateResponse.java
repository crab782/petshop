package com.petshop.dto.his;

import lombok.Data;
import java.math.BigDecimal;

/**
 * HIS 治疗费用计算响应 DTO
 */
@Data
public class HisTreatmentFeeCalculateResponse {
    private BigDecimal serviceFee;
    private BigDecimal productFee;
    private BigDecimal discount;
    private BigDecimal totalAmount;
    private String currency;
}
