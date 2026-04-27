package com.petshop.dto.risk;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 价格监控 DTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "价格监控 DTO")
public class PriceMonitorDTO {

    @Schema(description = "主键 ID")
    private Long id;

    @Schema(description = "商品 ID")
    private Integer productId;

    @Schema(description = "商家 ID")
    private Integer merchantId;

    @Schema(description = "商品名称")
    private String productName;

    @Schema(description = "当前价格")
    private BigDecimal currentPrice;

    @Schema(description = "基准价格")
    private BigDecimal baselinePrice;

    @Schema(description = "价格偏差率（%）")
    private BigDecimal priceDeviation;

    @Schema(description = "异常类型")
    private String abnormalType;

    @Schema(description = "异常级别")
    private String abnormalLevel;

    @Schema(description = "触发规则")
    private String triggerRule;

    @Schema(description = "是否自动拦截")
    private Boolean autoBlocked;

    @Schema(description = "拦截原因")
    private String blockReason;

    @Schema(description = "处理人 ID")
    private Integer handlerId;

    @Schema(description = "处理意见")
    private String handleOpinion;

    @Schema(description = "处理结果")
    private String handleResult;

    @Schema(description = "处理时间")
    private LocalDateTime handledAt;

    @Schema(description = "状态")
    private String status;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
