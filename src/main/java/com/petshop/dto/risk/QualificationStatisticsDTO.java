package com.petshop.dto.risk;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

/**
 * 资质统计数据 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "资质统计数据")
public class QualificationStatisticsDTO {

    @Schema(description = "总资质数")
    private Long totalQualifications;

    @Schema(description = "待审核数")
    private Long pendingCount;

    @Schema(description = "已通过数")
    private Long approvedCount;

    @Schema(description = "已拒绝数")
    private Long rejectedCount;

    @Schema(description = "已过期数")
    private Long expiredCount;

    @Schema(description = "已撤销数")
    private Long revokedCount;

    @Schema(description = "商家资质数")
    private Long merchantQualifications;

    @Schema(description = "商品资质数")
    private Long productQualifications;

    @Schema(description = "服务资质数")
    private Long serviceQualifications;

    @Schema(description = "营业执照数")
    private Long businessLicenseCount;

    @Schema(description = "健康证数")
    private Long healthCertificateCount;

    @Schema(description = "专业资格证数")
    private Long professionalCertCount;

    @Schema(description = "品牌授权数")
    private Long brandAuthCount;

    @Schema(description = "质量认证数")
    private Long qualityCertCount;

    @Schema(description = "虚假资质数")
    private Long fakeQualificationCount;

    @Schema(description = "即将到期数")
    private Long expiringCount;

    @Schema(description = "资质通过率（%）")
    private BigDecimal approvalRate;

    @Schema(description = "资质验证率（%）")
    private BigDecimal verificationRate;
}
