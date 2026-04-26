package com.petshop.dto;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class ServiceRecordDTO {
    private Integer id;
    private Integer merchantId;
    private Integer appointmentId;
    private Integer userId;
    private Integer petId;
    private Integer technicianId;
    private Integer serviceItemId;
    private String recordNo;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private Integer actualDuration;
    private String status;
    private String serviceResult;
    private List<String> beforePhotos;
    private List<String> afterPhotos;
    private java.math.BigDecimal qualityScore;
    private Integer customerSatisfaction;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    private String appointmentNo;
    private String userName;
    private String petName;
    private String serviceItemName;
    private String technicianName;
}
