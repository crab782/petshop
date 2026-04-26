package com.petshop.dto.his;

import lombok.Data;
import java.math.BigDecimal;
import java.util.List;

/**
 * HIS 治疗方案响应 DTO
 */
@Data
public class HisTreatmentPlanResponse {
    private Long planId;
    private String planName;
    private BigDecimal totalAmount;
    private Integer duration;
    private List<TreatmentItem> treatmentItems;
    private String remark;
    
    @Data
    public static class TreatmentItem {
        private Long itemId;
        private String itemName;
        private BigDecimal price;
        private Integer quantity;
    }
}
