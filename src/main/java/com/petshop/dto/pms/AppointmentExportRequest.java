package com.petshop.dto.pms;

import lombok.Data;

/**
 * 预约导出请求 DTO
 */
@Data
public class AppointmentExportRequest {
    private Long merchantId;
    private String startDate;
    private String endDate;
    private String status;
    private String exportType;
}
