package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 汇率历史实体类
 */
@Data
@TableName("currency_rate_history")
public class CurrencyRateHistory {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String fromCurrency;

    private String toCurrency;

    private BigDecimal rate;

    private LocalDateTime rateTimestamp;

    private String rateSource;

    private String rateType;

    private LocalDateTime createdAt;
}
