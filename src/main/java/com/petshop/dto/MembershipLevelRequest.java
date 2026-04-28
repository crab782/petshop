package com.petshop.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class MembershipLevelRequest {

    @NotBlank(message = "会员等级名称不能为空")
    private String name;

    @NotNull(message = "折扣率不能为空")
    @DecimalMin(value = "0.1", message = "折扣率最小为0.1")
    @DecimalMax(value = "1.0", message = "折扣率最大为1.0")
    private BigDecimal discountRate;

    private String benefits;

    @NotNull(message = "价格不能为空")
    @Positive(message = "价格必须大于0")
    private BigDecimal price;

    @NotNull(message = "有效期天数不能为空")
    @Positive(message = "有效期天数必须大于0")
    private Integer durationDays;

    private Integer minPoints;

    private Integer maxPoints;

    private String status;
}
