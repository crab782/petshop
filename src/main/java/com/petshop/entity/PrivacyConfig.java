package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@TableName("platform_privacy_config")
public class PrivacyConfig {

    @TableId(type = IdType.AUTO)
    private Integer id;

    private String configKey;

    private String configValue;

    private String configType;

    private String category;

    private String title;

    private String description;

    private Boolean isRequired;

    private Boolean isEnabled;

    private String version;

    private LocalDate effectiveDate;

    private LocalDate expiryDate;

    private Integer createdBy;

    private Integer updatedBy;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
