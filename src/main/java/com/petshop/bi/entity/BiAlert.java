package com.petshop.bi.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BiAlert {
    private Long id;
    private String alertType;
    private String alertLevel;
    private String title;
    private String message;
    private String metricName;
    private Object currentValue;
    private Object thresholdValue;
    private LocalDateTime triggerTime;
    private Boolean isHandled;
    private String handledBy;
    private LocalDateTime handledTime;
}
