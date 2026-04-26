package com.petshop.dto.bi;

import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data
public class SalesPredictionDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    private String startDate;
    private String endDate;
    private String period;
    private BigDecimal predictedSales;
    private BigDecimal confidenceLevel;
    private String trend;
    private List<Map<String, Object>> timeSeriesData;
    private Map<String, Object> modelMetrics;
    private String recommendation;
}
