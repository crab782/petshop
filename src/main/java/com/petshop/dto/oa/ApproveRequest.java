package com.petshop.dto.oa;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 审批操作请求
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "审批操作请求")
public class ApproveRequest {

    @NotNull(message = "审批 ID 不能为空")
    @Schema(description = "审批 ID", required = true)
    private Integer approvalId;

    @NotNull(message = "审批操作不能为空")
    @Schema(description = "审批操作（APPROVE-通过，REJECT-拒绝）", required = true)
    private String action;

    @NotBlank(message = "审批意见不能为空")
    @Schema(description = "审批意见", required = true)
    private String opinion;

    @Schema(description = "IP 地址")
    private String ipAddress;
}
