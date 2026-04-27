package com.petshop.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.io.Serializable;
import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserSegmentRule implements Serializable {

    private static final long serialVersionUID = 1L;

    private Integer id;

    private String ruleName;

    private String ruleType;

    private String description;

    private BigDecimal minConsumptionAmount;

    private BigDecimal maxConsumptionAmount;

    private Integer minConsumptionCount;

    private Integer maxConsumptionCount;

    private Integer minPetCount;

    private Integer maxPetCount;

    private Integer minActivityScore;

    private Integer maxActivityScore;

    private Integer minInactiveDays;

    private Integer maxInactiveDays;

    private Integer minConsumptionIntervalDays;

    private Integer maxConsumptionIntervalDays;

    private Integer weight;

    private Integer priority;

    private String status;

    private List<String> tags;

    private BigDecimal threshold;

    private String operator;

    private String logicType;
}
