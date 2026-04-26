package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("bi_report_template")
public class BiReportTemplate {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String templateName;

    private String templateType;

    private String businessDomain;

    private String description;

    private String sqlTemplate;

    private String paramsConfig;

    private String columnsConfig;

    private String chartConfig;

    private String exampleData;

    private Integer usageCount;

    private Boolean isSystem;

    private String createdBy;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
