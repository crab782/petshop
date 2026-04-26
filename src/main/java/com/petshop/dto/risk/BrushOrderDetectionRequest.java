package com.petshop.dto.risk;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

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

    @Schema(description = "用户 ID")
    private Long userId;

    @Schema(description = "商家 ID")
    private Long merchantId;

    @Schema(description = "刷单类型：sameIP-同 IP 下单，frequent-频繁下单，abnormalTime-异常时间下单，virtualGoods-虚拟商品")
    @Pattern(regexp = "^(sameIP|frequent|abnormalTime|virtualGoods)$", message = "刷单类型无效")
    private String brushType;

    @Schema(description = "可疑分数范围：最小值")
    @Min(value = 0, message = "可疑分数最小为 0")
    private Integer minScore;

    @Schema(description = "可疑分数范围：最大值")
    @Max(value = 100, message = "可疑分数最大为 100")
    private Integer maxScore;

    @Schema(description = "检测状态：pending-待审核，confirmed-已确认，falsePositive-误报，ignored-已忽略")
    @Pattern(regexp = "^(pending|confirmed|falsePositive|ignored)$", message = "检测状态无效")
    private String detectStatus;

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
     * 创建刷单检测请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "创建刷单检测请求")
    public static class CreateRequest {
        @NotNull(message = "用户 ID 不能为空")
        private Long userId;

        @NotNull(message = "商家 ID 不能为空")
        private Long merchantId;

        @NotBlank(message = "订单 ID 列表不能为空")
        private String orderIds;

        @NotBlank(message = "刷单类型不能为空")
        private String brushType;

        @NotNull(message = "可疑分数不能为空")
        @Min(value = 0, message = "可疑分数最小为 0")
        @Max(value = 100, message = "可疑分数最大为 100")
        private Integer suspiciousScore;

        @NotBlank(message = "证据描述不能为空")
        private String evidence;
    }

    /**
     * 更新刷单检测请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "更新刷单检测请求")
    public static class UpdateRequest {
        @NotNull(message = "ID 不能为空")
        private Long id;

        @Pattern(regexp = "^(pending|confirmed|falsePositive|ignored)$", message = "检测状态无效")
        private String detectStatus;

        @Size(max = 500, message = "处理说明不能超过 500 字符")
        private String processNote;

        private Long auditorId;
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

        @NotBlank(message = "审核状态不能为空")
        private String detectStatus;

        @NotNull(message = "审核人 ID 不能为空")
        private Long auditorId;

        private String processNote;
    }
}
