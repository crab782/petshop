package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;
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

    private LocalDate rateDate;

    private LocalDateTime rateTime;

    private String rateSource;

    private Boolean live;

    private BigDecimal buyRate;

    private BigDecimal sellRate;

    private BigDecimal middleRate;

    private BigDecimal spread;

    private Boolean active;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    public Boolean getActive() {
        return active;
    }

    public Boolean getLive() {
        return live;
    }
}
