package com.petshop.dto.analytics;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ChartDataDTO {

    private String chartCode;
    private String chartType;
    private String title;
    private Object chartConfig;
    private Object data;
    private LocalDateTime dataTime;
    private Long cacheTtl;
}
