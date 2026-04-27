package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 货币汇率实体类
 */
@Data
@TableName("currency_rate")
public class CurrencyRate {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String fromCurrency;

    private String toCurrency;

    private BigDecimal rate;

    private BigDecimal inverseRate;

    private LocalDateTime rateDate;

    private LocalDateTime rateTime;

    private String rateSource;

    private Boolean isLive;

    private BigDecimal buyRate;

    private BigDecimal sellRate;

    private BigDecimal middleRate;

    private BigDecimal spread;

    private Boolean isActive;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
