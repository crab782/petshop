package com.petshop.dto.pms;

import lombok.Data;
import java.math.BigDecimal;
import java.util.List;

/**
 * 质量趋势 DTO
 */
@Data
public class QualityTrendDTO {
    private String date;
    private BigDecimal avgScore;
    private Integer totalRecords;
    private Integer passCount;
    private Integer failCount;
    private BigDecimal passRate;
}
