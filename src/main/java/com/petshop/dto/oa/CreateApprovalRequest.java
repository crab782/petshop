package com.petshop.dto.oa;

import com.petshop.enums.ApprovalType;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * 创建审批请求
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "创建审批请求")
public class CreateApprovalRequest {

    @NotNull(message = "审批类型不能为空")
    @Schema(description = "审批类型", required = true)
    private ApprovalType type;

    @NotBlank(message = "申请原因不能为空")
    @Schema(description = "申请原因", required = true)
    private String reason;

    @Schema(description = "申请部门")
    private String department;

    @Schema(description = "附件 URL 列表")
    private List<String> attachmentUrls;

    @Schema(description = "紧急程度（1-普通，2-紧急，3-非常紧急）")
    private Integer urgencyLevel;

    @Schema(description = "备注")
    private String remark;

    @Schema(description = "审批节点列表")
    private List<ApprovalNodeRequest> nodes;

    /**
     * 审批节点请求
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ApprovalNodeRequest {

        @Schema(description = "节点名称")
        private String nodeName;

        @Schema(description = "审批人 ID")
        private Integer approverId;

        @Schema(description = "审批角色")
        private String approverRole;
    }
}
