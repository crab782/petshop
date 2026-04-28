package com.petshop.dto.pms;

import lombok.Data;
import java.math.BigDecimal;

/**
 * 质量排名 DTO
 */
@Data
public class QualityRankingDTO {
    private String name;
    private BigDecimal score;
    private Integer rank;
    private Integer trend;
}
