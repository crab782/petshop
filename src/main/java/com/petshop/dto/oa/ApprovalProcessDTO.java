package com.petshop.dto.oa;

import com.petshop.enums.ApprovalType;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;
import java.util.List;

/**
 * 审批流程定义 DTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "审批流程定义 DTO")
public class ApprovalProcessDTO {

    @Schema(description = "主键 ID")
    private Integer id;

    @Schema(description = "流程名称")
    @NotBlank(message = "流程名称不能为空")
    private String processName;

    @Schema(description = "审批类型")
    @NotNull(message = "审批类型不能为空")
    private ApprovalType approvalType;

    @Schema(description = "流程描述")
    private String description;

    @Schema(description = "流程图标")
    private String icon;

    @Schema(description = "是否启用")
    @Builder.Default
    private Boolean enabled = true;

    @Schema(description = "是否默认流程")
    @Builder.Default
    private Boolean isDefault = false;

    @Schema(description = "节点列表")
    private List<ApprovalNodeDTO> nodes;

    @Schema(description = "创建人 ID")
    private Integer creatorId;

    @Schema(description = "创建人姓名")
    private String creatorName;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
