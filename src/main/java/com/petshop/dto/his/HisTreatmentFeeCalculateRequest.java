package com.petshop.dto.his;

import lombok.Data;
import java.util.List;

/**
 * HIS 治疗费用计算请求 DTO
 */
@Data
public class HisTreatmentFeeCalculateRequest {
    private Long petId;
    private List<Long> serviceItemIds;
    private List<Long> productItemIds;
}
