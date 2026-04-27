package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * 地区数据保护实体类
 */
@Data
@TableName("region_data_protection")
public class RegionDataProtection {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String regionCode;

    private String protectionType;

    private String protectionName;

    private String protectionCode;

    private String description;

    private Boolean mandatory;

    private String requirements;

    private String dataLocalizationRequired;

    private String approvedDataCenters;

    private String crossBorderTransferRules;

    private LocalDateTime effectiveDate;

    private LocalDateTime expiryDate;

    private String status;

    private String authority;

    private String referenceUrl;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
