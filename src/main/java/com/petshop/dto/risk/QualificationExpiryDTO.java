package com.petshop.dto.risk;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 资质到期 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "资质到期信息")
public class QualificationExpiryDTO {

    @Schema(description = "到期记录 ID")
    private Long id;

    @Schema(description = "资质记录 ID")
    private Long qualificationId;

    @Schema(description = "商家 ID")
    private Long merchantId;

    @Schema(description = "商家名称")
    private String merchantName;

    @Schema(description = "资质类型")
    private String qualificationType;

    @Schema(description = "资质名称")
    private String qualificationName;

    @Schema(description = "资质编号")
    private String qualificationNumber;

    @Schema(description = "有效期至")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate expiryDate;

    @Schema(description = "剩余天数")
    private Integer remainingDays;

    @Schema(description = "提醒级别：normal-正常提醒，urgent-紧急提醒，expired-已过期")
    private String reminderLevel;

    @Schema(description = "是否已提醒")
    private Boolean reminded;

    @Schema(description = "最后提醒时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime lastRemindTime;

    @Schema(description = "提醒方式：sms-短信，email-邮件，站内信")
    private String remindMethod;

    @Schema(description = "处理状态：pending-待处理，renewing-续期中，renewed-已续期，expired-已过期")
    private String processStatus;

    @Schema(description = "处理说明")
    private String processNote;

    @Schema(description = "创建时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createTime;

    @Schema(description = "更新时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updateTime;

    /**
     * 到期提醒配置嵌套类
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ReminderConfig {
        @Schema(description = "提前提醒天数")
        private Integer advanceDays;

        @Schema(description = "提醒频率：once-一次，daily-每天，weekly-每周")
        private String reminderFrequency;

        @Schema(description = "是否启用短信提醒")
        private Boolean smsEnabled;

        @Schema(description = "是否启用邮件提醒")
        private Boolean emailEnabled;

        @Schema(description = "是否启用站内信提醒")
        private Boolean inAppEnabled;
    }
}
