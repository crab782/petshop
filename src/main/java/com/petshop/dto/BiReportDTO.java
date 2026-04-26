package com.petshop.dto;

import lombok.Data;

@Data
public class BiReportDTO {

    private String reportName;

    private String reportType;

    private String businessDomain;

    private String description;

    private String sqlContent;

    private String paramsConfig;

    private String columnsConfig;

    private String chartConfig;

    private String status;

    private String remark;
}
