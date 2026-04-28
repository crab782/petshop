package com.petshop.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class FlashSaleParticipateRequest {

    @NotNull(message = "用户ID不能为空")
    private Long userId;

    @NotNull(message = "购买数量不能为空")
    @Min(value = 1, message = "购买数量必须大于0")
    private Integer quantity;
}
