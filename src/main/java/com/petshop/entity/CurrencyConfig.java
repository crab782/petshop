package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * 货币配置实体类
 */
@Data
@TableName("currency_config")
public class CurrencyConfig {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String currencyCode;

    private String currencyName;

    private String currencySymbol;

    private String currencyNameEn;

    private Boolean base;

    private Boolean active;

    private Integer decimalPlaces;

    private String symbolPosition;

    private String thousandSeparator;

    private String decimalSeparator;

    private String formatPattern;

    private String regionCode;

    private Integer sortOrder;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    public Boolean getActive() {
        return active;
    }

    public Boolean getBase() {
        return base;
    }
}
