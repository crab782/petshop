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
 * 资质记录 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "资质记录信息")
public class QualificationRecordDTO {

    @Schema(description = "资质记录 ID")
    private Long id;

    @Schema(description = "商家 ID")
    private Long merchantId;

    @Schema(description = "资质类型：businessLicense-营业执照，foodLicense-食品经营许可证，animalLicense-动物防疫合格证，other-其他")
    private String qualificationType;

    @Schema(description = "资质名称")
    private String qualificationName;

    @Schema(description = "资质编号")
    private String qualificationNumber;

    @Schema(description = "资质图片 URL 列表，逗号分隔")
    private String qualificationImages;

    @Schema(description = "发证机关")
    private String issuingAuthority;

    @Schema(description = "发证日期")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate issueDate;

    @Schema(description = "有效期至")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate expiryDate;

    @Schema(description = "审核状态：pending-待审核，approved-已通过，rejected-已拒绝，expired-已过期")
    private String auditStatus;

    @Schema(description = "是否到期提醒")
    private Boolean expiryReminder;

    @Schema(description = "最后提醒日期")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate lastReminderDate;

    @Schema(description = "审核人 ID")
    private Long auditorId;

    @Schema(description = "审核时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime auditTime;

    @Schema(description = "审核说明")
    private String auditNote;

    @Schema(description = "创建时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createTime;

    @Schema(description = "更新时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updateTime;

    /**
     * 资质详情嵌套类
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class QualificationDetail {
        @Schema(description = "资质正面图片 URL")
        private String frontImage;

        @Schema(description = "资质反面图片 URL")
        private String backImage;

        @Schema(description = "资质详细信息")
        private String detailDescription;

        @Schema(description = "备注")
        private String remarks;
    }
}
