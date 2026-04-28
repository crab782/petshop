package com.petshop.dto.pms;

import lombok.Data;
import java.math.BigDecimal;

/**
 * 标准优化 DTO
 */
@Data
public class StandardOptimizationDTO {
    private Long id;
    private String standardName;
    private BigDecimal currentValue;
    private BigDecimal optimizedValue;
    private BigDecimal improvementRate;
    private String suggestion;
}
