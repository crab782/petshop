package com.petshop.dto.pms;

import lombok.Data;
import java.math.BigDecimal;

/**
 * 质量告警 DTO
 */
@Data
public class QualityAlertDTO {
    private Long id;
    private String alertType;
    private String alertLevel;
    private String title;
    private String description;
    private BigDecimal score;
    private String status;
    private String createdAt;
}
