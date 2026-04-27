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
 * 刷单检测请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "刷单检测请求")
public class BrushOrderDetectionRequest {

    @Schema(description = "检测记录 ID")
    private Long id;

    @Schema(description = "订单 ID")
    private String orderId;

    @Schema(description = "用户 ID")
    private Integer userId;

    @Schema(description = "设备 ID")
    private String deviceId;

    @Schema(description = "IP 地址")
    private String ipAddress;

    @Schema(description = "检测类型：frequency/pattern/device/ip/behavior")
    @Pattern(regexp = "^(frequency|pattern|device|ip|behavior)$", message = "检测类型无效")
    private String detectionType;

    @Schema(description = "置信度范围：最小值")
    @Min(value = 0, message = "置信度最小为 0")
    private BigDecimal minConfidenceScore;

    @Schema(description = "置信度范围：最大值")
    @Max(value = 100, message = "置信度最大为 100")
    private BigDecimal maxConfidenceScore;

    @Schema(description = "状态：pending/confirmed/false_positive/ignored")
    @Pattern(regexp = "^(pending|confirmed|false_positive|ignored)$", message = "状态无效")
    private String status;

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
     * 创建刷单检测记录请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "创建刷单检测记录请求")
    public static class CreateRequest {
        @NotBlank(message = "订单 ID 不能为空")
        private String orderId;

        @NotNull(message = "用户 ID 不能为空")
        private Integer userId;

        private String deviceId;

        private String ipAddress;

        @NotBlank(message = "检测类型不能为空")
        @Pattern(regexp = "^(frequency|pattern|device|ip|behavior)$", message = "检测类型无效")
        private String detectionType;

        @NotNull(message = "置信度不能为空")
        @Min(value = 0, message = "置信度最小为 0")
        @Max(value = 100, message = "置信度最大为 100")
        private BigDecimal confidenceScore;

        private String relatedOrders;

        @NotBlank(message = "模式描述不能为空")
        private String patternDescription;
    }

    /**
     * 更新刷单检测记录请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "更新刷单检测记录请求")
    public static class UpdateRequest {
        @NotNull(message = "ID 不能为空")
        private Long id;

        @Pattern(regexp = "^(pending|confirmed|false_positive|ignored)$", message = "状态无效")
        private String status;

        @Size(max = 500, message = "处理意见不能超过 500 字符")
        private String handleOpinion;

        private Integer handlerId;
    }

    /**
     * 批量审核请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "批量审核请求")
    public static class BatchAuditRequest {
        @NotEmpty(message = "ID 列表不能为空")
        private List<Long> ids;

        @NotBlank(message = "状态不能为空")
        private String status;

        @NotNull(message = "处理人 ID 不能为空")
        private Integer handlerId;

        private String handleOpinion;
    }
}
