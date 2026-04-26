package com.petshop.dto;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class ServiceRecordUpdateRequest {
    private LocalDateTime endTime;
    private String serviceResult;
    private List<String> beforePhotos;
    private List<String> afterPhotos;
    private Integer customerSatisfaction;
}
