package com.petshop.dto;

import com.petshop.enums.ApprovalType;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.List;

@Data
@Schema(description = "审批流程创建请求")
public class ApprovalWorkflowRequest {

    @NotNull(message = "审批类型不能为空")
    @Schema(description = "审批类型", required = true)
    private ApprovalType type;

    @NotBlank(message = "审批标题不能为空")
    @Schema(description = "审批标题", required = true)
    private String title;

    @NotNull(message = "申请人ID不能为空")
    @Schema(description = "申请人ID", required = true)
    private Long applicantId;

    @Schema(description = "申请人姓名")
    private String applicantName;

    @Schema(description = "申请部门")
    private String department;

    @NotBlank(message = "申请原因不能为空")
    @Schema(description = "申请原因", required = true)
    private String reason;

    @Schema(description = "关联业务ID")
    private Long businessId;

    @Schema(description = "关联业务类型")
    private String businessType;

    @Schema(description = "附件URL列表")
    private List<String> attachmentUrls;

    @Schema(description = "紧急程度（1-普通，2-紧急，3-非常紧急）")
    private Integer urgencyLevel;

    @Schema(description = "审批人ID列表（按审批顺序）")
    private List<Long> approverIds;

    @Schema(description = "审批人姓名列表（按审批顺序）")
    private List<String> approverNames;

    @Schema(description = "备注")
    private String remark;
}
