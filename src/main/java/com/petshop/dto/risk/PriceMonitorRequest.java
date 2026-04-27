package com.petshop.dto.risk;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 价格监控请求 DTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "价格监控请求")
public class PriceMonitorRequest {

    @NotNull(message = "页码不能为空")
    @Schema(description = "页码", defaultValue = "1")
    private Integer pageNum;

    @NotNull(message = "每页数量不能为空")
    @Schema(description = "每页数量", defaultValue = "10")
    private Integer pageSize;

    @Schema(description = "商品 ID")
    private Integer productId;

    @Schema(description = "商家 ID")
    private Integer merchantId;

    @Schema(description = "异常类型")
    private String abnormalType;

    @Schema(description = "异常级别")
    private String abnormalLevel;

    @Schema(description = "状态")
    private String status;

    @Schema(description = "是否自动拦截")
    private Boolean autoBlocked;

    @Schema(description = "开始时间")
    private LocalDateTime startTime;

    @Schema(description = "结束时间")
    private LocalDateTime endTime;

    @Schema(description = "关键字")
    private String keyword;

    /**
     * 处理请求
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    @Schema(description = "处理价格监控记录请求")
    public static class HandleRequest {
        @NotNull(message = "监控记录 ID 不能为空")
        @Schema(description = "监控记录 ID", required = true)
        private Long id;

        @NotBlank(message = "处理意见不能为空")
        @Schema(description = "处理意见", required = true)
        private String handleOpinion;

        @NotBlank(message = "处理结果不能为空")
        @Schema(description = "处理结果：approved/adjusted/removed/ignored", required = true)
        private String handleResult;
    }

    /**
     * 批量操作请求
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    @Schema(description = "批量操作价格监控记录请求")
    public static class BatchOperationRequest {
        @NotNull(message = "ID 列表不能为空")
        @Schema(description = "ID 列表", required = true)
        private java.util.List<Long> ids;

        @NotBlank(message = "操作类型不能为空")
        @Schema(description = "操作类型：approve/ignore/resolve", required = true)
        private String operation;

        @Schema(description = "处理意见")
        private String handleOpinion;
    }
}
