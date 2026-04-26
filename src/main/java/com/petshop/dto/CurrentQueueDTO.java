package com.petshop.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CurrentQueueDTO {
    private Integer currentServingNumber;
    private Integer waitingCount;
    private String merchantName;
}
