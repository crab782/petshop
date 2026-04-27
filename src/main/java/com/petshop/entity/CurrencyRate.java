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

    /**
     * 主键ID
     */
    @TableId(type = IdType.AUTO)
    private Long id;

    /**
     * 源货币代码（如CNY, USD, EUR等）
     */
    private String fromCurrency;

    /**
     * 目标货币代码
     */
    private String toCurrency;

    /**
     * 汇率
     */
    private BigDecimal rate;

    /**
     * 生效日期
     */
    private LocalDateTime effectiveDate;

    /**
     * 创建时间
     */
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    private LocalDateTime updatedAt;
}
