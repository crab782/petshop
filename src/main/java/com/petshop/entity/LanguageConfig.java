package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("language_config")
public class LanguageConfig {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String languageCode;

    private String languageName;

    private String nativeName;

    private Boolean isDefault;

    private Boolean isActive;

    private Boolean isRtl;

    private String flagIcon;

    private String dateFormat;

    private String timeFormat;

    private String decimalSeparator;

    private String thousandSeparator;

    private String currencySymbol;

    private String currencyPosition;

    private Integer sortOrder;

    private String translationEngine;

    private String apiKey;

    private String apiEndpoint;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
