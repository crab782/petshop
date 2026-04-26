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
 * 审批流程创建/更新请求
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "审批流程创建/更新请求")
public class ApprovalProcessRequest {

    @NotBlank(message = "流程名称不能为空")
    @Schema(description = "流程名称", required = true)
    private String name;

    @NotNull(message = "审批类型不能为空")
    @Schema(description = "审批类型", required = true)
    private String type;

    @Schema(description = "流程描述")
    private String description;

    @Schema(description = "流程节点配置（JSON 格式）")
    private String nodeConfig;

    @Schema(description = "排序顺序")
    @Builder.Default
    private Integer sortOrder = 0;

    @Schema(description = "是否启用")
    @Builder.Default
    private Boolean isActive = true;

    @Schema(description = "节点列表（用于创建/更新时传入）")
    private List<ApprovalNodeRequest> nodes;
}
