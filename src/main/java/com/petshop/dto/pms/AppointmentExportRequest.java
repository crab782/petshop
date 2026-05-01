package com.petshop.dto.pms;

import lombok.Data;

import java.util.List;

/**
 * 预约导出请求 DTO
 */
@Data
public class AppointmentExportRequest {
    private Long merchantId;
    private List<Long> merchantIds;
    private String dateRange;
    private String startDate;
    private String endDate;
    private String status;
    private String exportType;
}
