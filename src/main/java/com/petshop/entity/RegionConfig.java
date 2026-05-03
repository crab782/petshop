package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("region_config")
public class RegionConfig {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String regionCode;

    private String regionName;

    private String defaultLanguage;

    private String defaultCurrency;

    private String timezone;

    private String status;

    private BigDecimal taxRate;

    private Boolean taxIncluded;

    private String supportedLanguages;

    private String supportedCurrencies;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
