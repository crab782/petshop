package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("bi_report")
public class BiReport {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String reportName;

    private String reportType;

    private String businessDomain;

    private String description;

    private String sqlContent;

    private String paramsConfig;

    private String columnsConfig;

    private String chartConfig;

    private String data;

    private String status;

    private Long createdBy;

    private String creatorName;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    private Integer viewCount;

    private Integer shareCount;

    private String remark;
}
