package com.petshop.entity.risk;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 商家资质实体
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@TableName("risk_merchant_qualification")
@Schema(description = "商家资质")
public class MerchantQualification {
    @TableId(type = IdType.AUTO)
    @Schema(description = "ID")
    private Long id;

    @Schema(description = "商家 ID")
    private Long merchantId;

    @Schema(description = "商家名称")
    private String merchantName;

    @Schema(description = "资质类型：business_license-营业执照，food_license-食品经营许可证，vet_license-兽医许可证，other-其他")
    private String qualificationType;

    @Schema(description = "资质名称")
    private String qualificationName;

    @Schema(description = "资质编号")
    private String qualificationNo;

    @Schema(description = "资质图片 URL")
    private String qualificationImages;

    @Schema(description = "发证机关")
    private String issueAuthority;

    @Schema(description = "发证日期")
    private LocalDateTime issueDate;

    @Schema(description = "有效期至")
    private LocalDateTime expiryDate;

    @Schema(description = "审核状态：pending-待审核，approved-已通过，rejected-已拒绝")
    private String auditStatus;

    @Schema(description = "审核人 ID")
    private Long auditorId;

    @Schema(description = "审核时间")
    private LocalDateTime auditTime;

    @Schema(description = "审核意见")
    private String auditOpinion;

    @Schema(description = "是否到期提醒")
    private Boolean isExpiryReminder;

    @Schema(description = "提醒天数")
    private Integer reminderDays;

    @Schema(description = "是否虚假资质")
    private Boolean isFake;

    @Schema(description = "创建人 ID")
    private Long creatorId;

    @Schema(description = "创建时间")
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;

    @Schema(description = "更新人 ID")
    private Long updaterId;

    @Schema(description = "更新时间")
    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updateTime;
}
