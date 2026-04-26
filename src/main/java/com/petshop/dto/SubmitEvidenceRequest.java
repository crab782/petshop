package com.petshop.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SubmitEvidenceRequest {
    
    private Integer refundId;
    
    private String evidence;
    
    private String description;
}
