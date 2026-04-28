package com.petshop.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class FlashSaleCreateRequest {

    @NotBlank(message = "活动名称不能为空")
    @Size(max = 100, message = "活动名称长度不能超过100个字符")
    private String activityName;

    @NotNull(message = "商品ID不能为空")
    private Long productId;

    @NotNull(message = "商家ID不能为空")
    private Long merchantId;

    @NotNull(message = "闪购价格不能为空")
    @DecimalMin(value = "0.01", message = "闪购价格必须大于0")
    private BigDecimal flashPrice;

    @NotNull(message = "原价不能为空")
    @DecimalMin(value = "0.01", message = "原价必须大于0")
    private BigDecimal originalPrice;

    @NotNull(message = "总数量不能为空")
    @Min(value = 1, message = "总数量必须大于0")
    private Integer totalQuantity;

    @Min(value = 1, message = "每人限购数量必须大于0")
    private Integer limitPerUser;

    @NotNull(message = "开始时间不能为空")
    private LocalDateTime startTime;

    @NotNull(message = "结束时间不能为空")
    private LocalDateTime endTime;

    @Size(max = 500, message = "描述长度不能超过500个字符")
    private String description;
}
