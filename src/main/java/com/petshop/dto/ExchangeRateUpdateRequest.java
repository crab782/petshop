package com.petshop.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class ExchangeRateUpdateRequest {

    @NotBlank(message = "源货币不能为空")
    private String fromCurrency;

    @NotBlank(message = "目标货币不能为空")
    private String toCurrency;

    @NotNull(message = "汇率不能为空")
    @DecimalMin(value = "0.00000001", message = "汇率必须大于0")
    private BigDecimal rate;

    private String rateSource;

    private BigDecimal buyRate;

    private BigDecimal sellRate;

    private BigDecimal middleRate;

    private Boolean isLive;
}
