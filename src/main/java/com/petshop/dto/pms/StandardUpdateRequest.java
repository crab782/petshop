package com.petshop.dto.pms;

import lombok.Data;
import java.math.BigDecimal;

/**
 * 标准更新请求 DTO
 */
@Data
public class StandardUpdateRequest {
    private Long id;
    private String standardName;
    private BigDecimal newValue;
    private String reason;
    private String name;
}
