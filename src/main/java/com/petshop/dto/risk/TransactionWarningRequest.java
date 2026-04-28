package com.petshop.dto.risk;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 交易预警请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "交易预警请求")
public class TransactionWarningRequest {

    @Schema(description = "预警 ID")
    private Long id;

    @Schema(description = "预警类型：largeAmount-大额交易，frequent-频繁交易，abnormal-异常交易，blacklist-黑名单交易")
    @Pattern(regexp = "^(largeAmount|frequent|abnormal|blacklist)$", message = "预警类型无效")
    private String warningType;

    @Schema(description = "预警级别：low-低级，medium-中级，high-高级，critical-紧急")
    @Pattern(regexp = "^(low|medium|high|critical)$", message = "预警级别无效")
    private String warningLevel;

    @Schema(description = "用户 ID")
    private Long userId;

    @Schema(description = "商家 ID")
    private Long merchantId;

    @Schema(description = "处理状态：pending-待处理，processing-处理中，resolved-已解决，falseAlarm-误报")
    @Pattern(regexp = "^(pending|processing|resolved|falseAlarm)$", message = "处理状态无效")
    private String processStatus;

    @Schema(description = "是否已通知")
    private Boolean notified;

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
     * 创建交易预警请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "创建交易预警请求")
    public static class CreateRequest {
        @NotBlank(message = "预警类型不能为空")
        private String warningType;

        @NotBlank(message = "预警级别不能为空")
        private String warningLevel;

        private Long userId;
        private Long merchantId;
        private Long orderId;

        @NotBlank(message = "预警内容不能为空")
        private String warningContent;

        private Long ruleId;
        private String ruleName;

        @NotNull(message = "风险分数不能为空")
        @Min(value = 0, message = "风险分数最小为 0")
        @Max(value = 100, message = "风险分数最大为 100")
        private Integer riskScore;
    }

    /**
     * 更新交易预警请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "更新交易预警请求")
    public static class UpdateRequest {
        @NotNull(message = "ID 不能为空")
        private Long id;

        @Pattern(regexp = "^(pending|processing|resolved|falseAlarm)$", message = "处理状态无效")
        private String processStatus;

        @Size(max = 1000, message = "处理说明不能超过 1000 字符")
        private String processNote;

        private Long processorId;
        private Boolean notified;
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

        @NotNull(message = "处理人 ID 不能为空")
        private Long processorId;

        private String processNote;
    }
}
