package com.petshop.dto;

import lombok.Data;

import java.util.List;

@Data
public class OperationKpiDTO {
    private Integer id;
    private String kpiName;
    private String kpiCode;
    private String kpiCategory;
    private Integer weight;
    private String targetValue;
    private String measurementMethod;
    private String status;
}
