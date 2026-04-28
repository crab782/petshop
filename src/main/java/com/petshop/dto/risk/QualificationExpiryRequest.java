package com.petshop.dto.risk;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

/**
 * 资质到期请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "资质到期请求")
public class QualificationExpiryRequest {

    @Schema(description = "到期记录 ID")
    private Long id;

    @Schema(description = "资质记录 ID")
    private Long qualificationId;

    @Schema(description = "商家 ID")
    private Long merchantId;

    @Schema(description = "提醒级别：normal-正常提醒，urgent-紧急提醒，expired-已过期")
    @Pattern(regexp = "^(normal|urgent|expired)$", message = "提醒级别无效")
    private String reminderLevel;

    @Schema(description = "是否已提醒")
    private Boolean reminded;

    @Schema(description = "处理状态：pending-待处理，renewing-续期中，renewed-已续期，expired-已过期")
    @Pattern(regexp = "^(pending|renewing|renewed|expired)$", message = "处理状态无效")
    private String processStatus;

    @Schema(description = "剩余天数范围：最小值")
    @Min(value = 0, message = "剩余天数最小为 0")
    private Integer minRemainingDays;

    @Schema(description = "剩余天数范围：最大值")
    @Min(value = 0, message = "剩余天数最小为 0")
    private Integer maxRemainingDays;

    @Schema(description = "分页：页码")
    @Min(value = 1, message = "页码最小为 1")
    private Integer pageNum = 1;

    @Schema(description = "分页：每页数量")
    @Min(value = 1, message = "每页数量最小为 1")
    @Max(value = 100, message = "每页数量最大为 100")
    private Integer pageSize = 10;

    /**
     * 创建资质到期提醒请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "创建资质到期提醒请求")
    public static class CreateRequest {
        @NotNull(message = "资质记录 ID 不能为空")
        private Long qualificationId;

        @NotNull(message = "商家 ID 不能为空")
        private Long merchantId;

        @NotNull(message = "有效期不能为空")
        @JsonFormat(pattern = "yyyy-MM-dd")
        private LocalDate expiryDate;

        @NotBlank(message = "提醒级别不能为空")
        private String reminderLevel;

        private String remindMethod;
    }

    /**
     * 更新资质到期请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "更新资质到期请求")
    public static class UpdateRequest {
        @NotNull(message = "ID 不能为空")
        private Long id;

        @Pattern(regexp = "^(pending|renewing|renewed|expired)$", message = "处理状态无效")
        private String processStatus;

        @Size(max = 500, message = "处理说明不能超过 500 字符")
        private String processNote;

        private Boolean reminded;
    }

    /**
     * 批量提醒请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "批量提醒请求")
    public static class BatchRemindRequest {
        @NotEmpty(message = "ID 列表不能为空")
        private List<Long> ids;

        @NotBlank(message = "提醒方式不能为空")
        @Pattern(regexp = "^(sms|email|inApp)$", message = "提醒方式无效")
        private String remindMethod;

        private String remindContent;
    }

    /**
     * 配置提醒规则请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "配置提醒规则请求")
    public static class ConfigReminderRequest {
        @NotNull(message = "提前提醒天数不能为空")
        @Min(value = 1, message = "提前提醒天数最小为 1")
        private Integer advanceDays;

        @Pattern(regexp = "^(once|daily|weekly)$", message = "提醒频率无效")
        private String reminderFrequency;

        private Boolean smsEnabled;
        private Boolean emailEnabled;
        private Boolean inAppEnabled;
    }
}
