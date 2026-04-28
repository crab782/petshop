package com.petshop.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
@Schema(description = "审批操作请求")
public class ApprovalActionRequest {

    @NotNull(message = "操作人ID不能为空")
    @Schema(description = "操作人ID", required = true)
    private Long operatorId;

    @Schema(description = "操作人姓名")
    private String operatorName;

    @NotBlank(message = "审批意见不能为空")
    @Schema(description = "审批意见", required = true)
    private String comment;

    @Schema(description = "下一审批人ID（可选，用于指定下一节点审批人）")
    private Long nextApproverId;

    @Schema(description = "下一审批人姓名")
    private String nextApproverName;
}
