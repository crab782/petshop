package com.petshop.dto.bi;

import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalTime;

@Data
public class BiAlertRuleDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    private String ruleCode;
    private String ruleName;
    private String ruleType;
    private String businessDomain;
    private String metricCode;
    private String conditionType;
    private BigDecimal thresholdValue;
    private BigDecimal thresholdMin;
    private BigDecimal thresholdMax;
    private String comparisonPeriod;
    private BigDecimal comparisonRatio;
    private String alertLevel;
    private String alertFrequency;
    private Integer checkInterval;
    private LocalTime effectiveTimeStart;
    private LocalTime effectiveTimeEnd;
    private String effectiveDays;
    private String notificationChannels;
    private String notificationRecipients;
    private String alertTemplate;
    private String callbackUrl;
    private Boolean isActive;
    private String description;
}
