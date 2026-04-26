package com.petshop.dto.bi;

import lombok.Data;

import java.util.List;
import java.util.Map;

@Data
public class TrendDataDTO {
    private String metricType;
    private String startDate;
    private String endDate;
    private List<Map<String, Object>> dataPoints;
    private Double growthRate;
    private Double averageValue;
    private Object maxValue;
    private Object minValue;
}
