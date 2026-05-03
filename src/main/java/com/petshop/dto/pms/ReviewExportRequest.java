package com.petshop.dto.pms;

import lombok.Data;

/**
 * 评价导出请求 DTO
 */
@Data
public class ReviewExportRequest {
    private Long serviceId;
    private String startDate;
    private String endDate;
    private Integer minRating;
    private Integer maxRating;
    private String format;
    private String dateRange;
    private java.util.List<Long> merchantIds;
}
