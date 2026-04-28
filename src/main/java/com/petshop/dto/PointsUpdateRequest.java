package com.petshop.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.Data;

@Data
public class PointsUpdateRequest {

    @NotNull(message = "用户ID不能为空")
    @Positive(message = "用户ID必须大于0")
    private Long userId;

    @NotNull(message = "积分变动值不能为空")
    private Integer points;

    @NotBlank(message = "变动类型不能为空")
    private String changeType;

    private String reason;

    private Long relatedOrderId;
}
