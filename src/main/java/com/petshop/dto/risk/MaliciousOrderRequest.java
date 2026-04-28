package com.petshop.dto.risk;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * 恶意订单请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "恶意订单请求")
public class MaliciousOrderRequest {

    @Schema(description = "记录 ID")
    private Long id;

    @Schema(description = "订单 ID")
    private Long orderId;

    @Schema(description = "订单类型：appointment-预约订单，product-商品订单")
    @Pattern(regexp = "^(appointment|product)$", message = "订单类型无效")
    private String orderType;

    @Schema(description = "用户 ID")
    private Long userId;

    @Schema(description = "商家 ID")
    private Long merchantId;

    @Schema(description = "恶意类型：fraud-欺诈，chargeback-恶意退款，threat-威胁勒索，abuse-滥用优惠")
    @Pattern(regexp = "^(fraud|chargeback|threat|abuse)$", message = "恶意类型无效")
    private String maliciousType;

    @Schema(description = "处理状态：pending-待处理，investigating-调查中，confirmed-已确认，rejected-已拒绝")
    @Pattern(regexp = "^(pending|investigating|confirmed|rejected)$", message = "处理状态无效")
    private String processStatus;

    @Schema(description = "开始时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime startTime;

    @Schema(description = "结束时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime endTime;

    @Schema(description = "分页：页码")
    @Min(value = 1, message = "页码最小为 1")
    private Integer pageNum = 1;

    @Schema(description = "分页：每页数量")
    @Min(value = 1, message = "每页数量最小为 1")
    @Max(value = 100, message = "每页数量最大为 100")
    private Integer pageSize = 10;

    /**
     * 创建恶意订单请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "创建恶意订单请求")
    public static class CreateRequest {
        @NotNull(message = "订单 ID 不能为空")
        private Long orderId;

        @NotBlank(message = "订单类型不能为空")
        private String orderType;

        @NotNull(message = "用户 ID 不能为空")
        private Long userId;

        @NotNull(message = "商家 ID 不能为空")
        private Long merchantId;

        @NotBlank(message = "恶意类型不能为空")
        private String maliciousType;

        @NotNull(message = "订单金额不能为空")
        private BigDecimal orderAmount;

        private BigDecimal lossAmount;
        private String evidence;
    }

    /**
     * 更新恶意订单请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "更新恶意订单请求")
    public static class UpdateRequest {
        @NotNull(message = "ID 不能为空")
        private Long id;

        @Pattern(regexp = "^(pending|investigating|confirmed|rejected)$", message = "处理状态无效")
        private String processStatus;

        @Pattern(regexp = "^(none|warn|ban|compensate)$", message = "处理结果无效")
        private String processResult;

        @Size(max = 1000, message = "处理说明不能超过 1000 字符")
        private String processNote;

        private Long processorId;
    }

    /**
     * 批量处理请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "批量处理请求")
    public static class BatchProcessRequest {
        @NotEmpty(message = "ID 列表不能为空")
        private List<Long> ids;

        @NotBlank(message = "处理状态不能为空")
        private String processStatus;

        @NotBlank(message = "处理结果不能为空")
        private String processResult;

        @NotNull(message = "处理人 ID 不能为空")
        private Long processorId;

        private String processNote;
    }
}
