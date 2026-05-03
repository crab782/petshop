package com.petshop.dto.analytics;

import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
public class DashboardDTO {

    private Long id;
    private String dashboardName;
    private String dashboardCode;
    private String dashboardType;
    private String description;
    private Object layoutConfig;
    private List<ChartConfig> chartConfigs;
    private Object filterConfig;
    private Integer refreshInterval;
    private Boolean autoRefresh;
    private Boolean isPublic;
    private Boolean isDefault;
    private Integer sortOrder;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @Data
    public static class ChartConfig {
        private String chartCode;
        private Position position;
        private Object customConfig;
    }

    @Data
    public static class Position {
        private Integer x;
        private Integer y;
        private Integer w;
        private Integer h;
    }
}
