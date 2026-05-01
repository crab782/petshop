package com.petshop.dto.his;

import lombok.Data;
import java.util.List;

/**
 * HIS 治疗方案请求 DTO
 */
@Data
public class HisTreatmentPlanRequest {
    private Long petId;
    private Long serviceId;
    private String diagnosis;
    private List<Long> treatmentItemIds;
    private String remark;
}
