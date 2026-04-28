package com.petshop.dto.oa;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "审批节点请求")
public class ApprovalNodeRequest {

    @Schema(description = "节点ID")
    private Long id;

    @Schema(description = "节点名称")
    private String nodeName;

    @Schema(description = "节点类型")
    private String nodeType;

    @Schema(description = "审批人ID")
    private Long approverId;

    @Schema(description = "审批人类型")
    private String approverType;

    @Schema(description = "排序顺序")
    private Integer sortOrder;

    @Schema(description = "是否必须审批")
    private Boolean required;
}
