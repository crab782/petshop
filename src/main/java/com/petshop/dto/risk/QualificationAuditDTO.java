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
 * 资质审核 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "资质审核信息")
public class QualificationAuditDTO {

    @Schema(description = "审核记录 ID")
    private Long id;

    @Schema(description = "资质记录 ID")
    private Long qualificationId;

    @Schema(description = "商家 ID")
    private Long merchantId;

    @Schema(description = "商家名称")
    private String merchantName;

    @Schema(description = "资质类型：businessLicense-营业执照，foodLicense-食品经营许可证，animalLicense-动物防疫合格证，other-其他")
    private String qualificationType;

    @Schema(description = "资质名称")
    private String qualificationName;

    @Schema(description = "资质编号")
    private String qualificationNumber;

    @Schema(description = "审核前状态")
    private String beforeStatus;

    @Schema(description = "审核后状态")
    private String afterStatus;

    @Schema(description = "审核操作：pass-通过，reject-拒绝，modify-修改")
    private String auditAction;

    @Schema(description = "审核人 ID")
    private Long auditorId;

    @Schema(description = "审核人名称")
    private String auditorName;

    @Schema(description = "审核时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime auditTime;

    @Schema(description = "审核说明")
    private String auditNote;

    @Schema(description = "拒绝原因")
    private String rejectReason;

    @Schema(description = "审核 IP 地址")
    private String auditIp;

    @Schema(description = "审核耗时（毫秒）")
    private Long auditDuration;

    @Schema(description = "是否虚假资质")
    private Boolean isFake;

    @Schema(description = "虚假类型")
    private String fakeType;

    @Schema(description = "置信度分数")
    private Integer confidenceScore;

    @Schema(description = "检测方式")
    private String detectionMethod;

    @Schema(description = "创建时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createTime;

    /**
     * 审核详情嵌套类
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class AuditDetailInfo {
        @Schema(description = "资质图片审核结果")
        private String imageAuditResult;

        @Schema(description = "资质信息审核结果")
        private String infoAuditResult;

        @Schema(description = "审核备注")
        private String remarks;

        @Schema(description = "需要补充的材料")
        private String requiredMaterials;
    }
}
