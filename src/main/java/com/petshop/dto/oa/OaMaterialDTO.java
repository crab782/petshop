package com.petshop.dto.oa;

import lombok.Data;
import java.math.BigDecimal;

/**
 * OA 物料 DTO
 */
@Data
public class OaMaterialDTO {
    private Integer id;
    private String name;
    private String code;
    private Integer categoryId;
    private String categoryName;
    private String unit;
    private BigDecimal price;
    private Integer stock;
    private Integer minStock;
    private String status;
    private String remark;
}
