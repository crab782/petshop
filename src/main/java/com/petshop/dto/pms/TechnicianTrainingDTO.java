package com.petshop.dto.pms;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class TechnicianTrainingDTO {
    private Integer id;
    private Integer technicianId;
    private String technicianName;
    private String trainingType;
    private String trainingName;
    private String trainingContent;
    private String trainer;
    private LocalDateTime startDate;
    private LocalDateTime endDate;
    private Integer duration;
    private String trainingResult;
    private Integer certificateObtained;
    private BigDecimal trainingCost;
    private Integer status;
}
