package com.petshop.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class ServiceImprovementUpdateRequest {
    private String rootCause;
    private String improvementPlan;
    private String expectedEffect;
    private String responsiblePerson;
    private LocalDate deadline;
    private String implementationStatus;
    private String effectEvaluation;
}
