package com.petshop.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class ServiceRecordCreateRequest {
    private Integer appointmentId;
    private Integer technicianId;
    private Integer serviceItemId;
    private LocalDateTime startTime;
    private String serviceResult;
}
