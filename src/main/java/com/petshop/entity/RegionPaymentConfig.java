package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 地区支付配置实体类
 */
@Data
@TableName("region_payment_config")
public class RegionPaymentConfig {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String regionCode;

    private String paymentMethod;

    private String paymentName;

    private String paymentType;

    private Boolean isActive;

    private Boolean isDefault;

    private BigDecimal processingFeeRate;

    private String supportedCurrencies;

    private Integer sortOrder;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
