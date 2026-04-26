package com.petshop.entity.pms;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 优化建议实体
 * 用于收集和管理来自系统、用户、商家和平台的优化建议
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("pms_improvement_suggestion")
@Schema(description = "优化建议实体")
public class PmsImprovementSuggestion implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "建议 ID")
    private Integer id;

    @NotNull(message = "建议类型不能为空")
    @Size(max = 50, message = "建议类型长度不能超过 50 个字符")
    @TableField("suggestion_type")
    @Schema(description = "建议类型：service-服务，process-流程，product-产品，other-其他")
    private String suggestionType;

    @TableField("target_id")
    @Schema(description = "目标对象 ID（对应的服务/流程/产品 ID）")
    private Integer targetId;

    @NotBlank(message = "建议标题不能为空")
    @Size(max = 255, message = "建议标题长度不能超过 255 个字符")
    @TableField("title")
    @Schema(description = "建议标题")
    private String title;

    @NotBlank(message = "建议内容不能为空")
    @TableField("content")
    @Schema(description = "建议详细内容")
    private String content;

    @Size(max = 50, message = "来源类型长度不能超过 50 个字符")
    @TableField("source")
    @Schema(description = "建议来源：system-系统，user-用户，merchant-商家，admin-管理员")
    private String source = "system";

    @TableField("source_id")
    @Schema(description = "来源 ID（对应用户/商家/管理员 ID）")
    private Integer sourceId;

    @TableField("status")
    @Schema(description = "处理状态：pending-待处理，reviewing-审核中，adopted-已采纳，rejected-已拒绝")
    private String status = "pending";

    @Size(max = 50, message = "优先级长度不能超过 50 个字符")
    @TableField("priority")
    @Schema(description = "优先级：low-低，medium-中，high-高")
    private String priority = "medium";

    @TableField("handler_id")
    @Schema(description = "处理人 ID")
    private Integer handlerId;

    @TableField("handle_result")
    @Schema(description = "处理结果说明")
    private String handleResult;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
