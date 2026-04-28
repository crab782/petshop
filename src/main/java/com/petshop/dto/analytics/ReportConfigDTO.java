package com.petshop.dto.analytics;

import lombok.Data;

import java.util.List;

@Data
public class ReportConfigDTO {

    private Long id;
    private String reportName;
    private String reportCode;
    private String reportType;
    private String businessDomain;
    private String description;
    private List<DimensionConfig> dimensions;
    private List<MetricConfig> metrics;
    private List<FilterConfig> filters;
    private String chartType;
    private Object chartConfig;
    private String dataSource;
    private String sqlTemplate;
    private Boolean cacheEnabled;
    private Integer cacheTtl;
    private Integer refreshInterval;
    private Boolean isPublic;
    private Boolean isBuiltin;
    private String status;
    private Integer sortOrder;

    @Data
    public static class DimensionConfig {
        private String fieldName;
        private String fieldLabel;
        private String dataType;
        private String formatPattern;
        private Boolean isRequired;
        private Integer sortOrder;
    }

    @Data
    public static class MetricConfig {
        private String fieldName;
        private String fieldLabel;
        private String aggregationType;
        private String formatPattern;
        private Integer sortOrder;
    }

    @Data
    public static class FilterConfig {
        private String fieldName;
        private String operator;
        private Object value;
        private String valueType;
    }
}
