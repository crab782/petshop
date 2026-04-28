package com.petshop.dto.api;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * API 应用 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "API 应用 DTO")
public class ApiApplicationDTO {

    @Schema(description = "主键 ID")
    private Integer id;

    @Schema(description = "应用名称")
    private String name;

    @Schema(description = "应用描述")
    private String description;

    @Schema(description = "应用类型：internal-内部应用，external-外部应用，partner-合作伙伴应用")
    private String appType;

    @Schema(description = "应用所有者 ID")
    private Integer ownerId;

    @Schema(description = "所有者类型：user-用户，merchant-商家")
    private String ownerType;

    @Schema(description = "应用状态：pending-待审核，approved-已通过，rejected-已拒绝，suspended-已暂停")
    private String status;

    @Schema(description = "回调 URL")
    private String callbackUrl;

    @Schema(description = "应用图标")
    private String icon;

    @Schema(description = "应用官网")
    private String website;

    @Schema(description = "联系人")
    private String contactName;

    @Schema(description = "联系邮箱")
    private String contactEmail;

    @Schema(description = "联系电话")
    private String contactPhone;

    @Schema(description = "审核人 ID")
    private Integer auditorId;

    @Schema(description = "审核时间")
    private LocalDateTime auditedAt;

    @Schema(description = "审核意见")
    private String auditRemark;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;

    @Schema(description = "Access Key")
    private String accessKey;
}
