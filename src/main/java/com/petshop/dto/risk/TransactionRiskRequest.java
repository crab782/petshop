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

/**
 * 交易风险请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "交易风险请求")
public class TransactionRiskRequest {

    @Schema(description = "交易 ID")
    @NotNull(message = "交易 ID 不能为空")
    private Long transactionId;

    @Schema(description = "交易类型：appointment-预约订单，product-商品订单")
    @NotBlank(message = "交易类型不能为空")
    @Pattern(regexp = "^(appointment|product)$", message = "交易类型必须是 appointment 或 product")
    private String transactionType;

    @Schema(description = "用户 ID")
    @NotNull(message = "用户 ID 不能为空")
    private Long userId;

    @Schema(description = "商家 ID")
    @NotNull(message = "商家 ID 不能为空")
    private Long merchantId;

    @Schema(description = "交易金额")
    @DecimalMin(value = "0.01", message = "交易金额必须大于 0")
    private BigDecimal amount;

    @Schema(description = "风险等级：low-低风险，medium-中风险，high-高风险")
    @Pattern(regexp = "^(low|medium|high)$", message = "风险等级必须是 low、medium 或 high")
    private String riskLevel;

    @Schema(description = "风险评分（0-100）")
    @Min(value = 0, message = "风险评分最小为 0")
    @Max(value = 100, message = "风险评分最大为 100")
    private Integer riskScore;

    @Schema(description = "风险标签列表，逗号分隔")
    private String riskTags;

    @Schema(description = "风险描述")
    @Size(max = 1000, message = "风险描述不能超过 1000 字符")
    private String riskDescription;

    @Schema(description = "处理状态：pending-待处理，processing-处理中，completed-已处理，ignored-已忽略")
    @Pattern(regexp = "^(pending|processing|completed|ignored)$", message = "处理状态无效")
    private String processStatus;

    @Schema(description = "处理人 ID")
    private Long processorId;

    @Schema(description = "处理时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime processTime;

    @Schema(description = "分页：页码")
    @Min(value = 1, message = "页码最小为 1")
    private Integer pageNum = 1;

    @Schema(description = "分页：每页数量")
    @Min(value = 1, message = "每页数量最小为 1")
    @Max(value = 100, message = "每页数量最大为 100")
    private Integer pageSize = 10;

    /**
     * 创建交易风险请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "创建交易风险请求")
    public static class CreateRequest {
        @NotNull(message = "交易 ID 不能为空")
        private Long transactionId;

        @NotBlank(message = "交易类型不能为空")
        private String transactionType;

        @NotNull(message = "用户 ID 不能为空")
        private Long userId;

        @NotNull(message = "商家 ID 不能为空")
        private Long merchantId;

        @NotNull(message = "交易金额不能为空")
        private BigDecimal amount;

        @NotBlank(message = "风险等级不能为空")
        private String riskLevel;

        @NotNull(message = "风险评分不能为空")
        private Integer riskScore;

        private String riskTags;
        private String riskDescription;
    }

    /**
     * 更新交易风险请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "更新交易风险请求")
    public static class UpdateRequest {
        @NotNull(message = "ID 不能为空")
        private Long id;

        private String riskLevel;
        private Integer riskScore;
        private String processStatus;
        private Long processorId;
        private String riskDescription;
    }
}
