package com.petshop.dto.oa;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 审批统计 DTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "审批统计 DTO")
public class ApprovalStatsDTO {

    @Schema(description = "总申请数")
    @Builder.Default
    private Integer total = 0;

    @Schema(description = "待处理数")
    @Builder.Default
    private Integer pending = 0;

    @Schema(description = "审批中数")
    @Builder.Default
    private Integer inProgress = 0;

    @Schema(description = "已通过数")
    @Builder.Default
    private Integer approved = 0;

    @Schema(description = "已拒绝数")
    @Builder.Default
    private Integer rejected = 0;

    @Schema(description = "已撤回数")
    @Builder.Default
    private Integer withdrawn = 0;

    @Schema(description = "今日申请数")
    @Builder.Default
    private Integer todayCount = 0;

    @Schema(description = "本周申请数")
    @Builder.Default
    private Integer weekCount = 0;

    @Schema(description = "本月申请数")
    @Builder.Default
    private Integer monthCount = 0;

    @Schema(description = "平均审批时长（小时）")
    private Double avgApprovalHours;

    @Schema(description = "审批通过率（百分比）")
    private Double approvalRate;

    @Schema(description = "按类型统计 - 请假")
    @Builder.Default
    private Integer leaveCount = 0;

    @Schema(description = "按类型统计 - 报销")
    @Builder.Default
    private Integer reimbursementCount = 0;

    @Schema(description = "按类型统计 - 采购")
    @Builder.Default
    private Integer purchaseCount = 0;

    @Schema(description = "按类型统计 - 用印")
    @Builder.Default
    private Integer sealCount = 0;

    @Schema(description = "按类型统计 - 其他")
    @Builder.Default
    private Integer otherCount = 0;

    @Schema(description = "部门统计 - 待我审批")
    @Builder.Default
    private Integer toBeApproved = 0;

    @Schema(description = "部门统计 - 我发起的")
    @Builder.Default
    private Integer myApplications = 0;

    @Schema(description = "部门统计 - 我已审批")
    @Builder.Default
    private Integer myApproved = 0;
}
