package com.petshop.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class ServiceImprovementRequest {
    private String sourceType;
    private Integer sourceId;
    private String problemDescription;
    private String rootCause;
    private String improvementPlan;
    private String expectedEffect;
    private String responsiblePerson;
    private LocalDate deadline;
}
