package com.petshop.dto.risk;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

/**
 * 内容审核统计数据 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "内容审核统计数据")
public class ContentStatisticsDTO {

    @Schema(description = "总审核数")
    private Long totalAudits;

    @Schema(description = "待审核数")
    private Long pendingCount;

    @Schema(description = "已通过数")
    private Long approvedCount;

    @Schema(description = "已拒绝数")
    private Long rejectedCount;

    @Schema(description = "审核中数")
    private Long reviewingCount;

    @Schema(description = "评价审核数")
    private Long reviewAudits;

    @Schema(description = "评论审核数")
    private Long commentAudits;

    @Schema(description = "商品描述审核数")
    private Long productDescAudits;

    @Schema(description = "服务描述审核数")
    private Long serviceDescAudits;

    @Schema(description = "头像审核数")
    private Long avatarAudits;

    @Schema(description = "昵称审核数")
    private Long nicknameAudits;

    @Schema(description = "公告审核数")
    private Long announcementAudits;

    @Schema(description = "敏感词命中次数")
    private Long sensitiveWordHits;

    @Schema(description = "举报处理数")
    private Long reportCount;

    @Schema(description = "审核通过率（%）")
    private BigDecimal approvalRate;

    @Schema(description = "平均审核时长（分钟）")
    private BigDecimal averageAuditDuration;
}
