package com.petshop.dto.risk;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 数据合规检查请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "数据合规检查请求")
public class DataComplianceCheckRequest {

    @Schema(description = "检查记录 ID")
    private Long id;

    @Schema(description = "检查类型：privacy-隐私合规，security-安全合规，retention-存储合规，usage-使用合规")
    @Pattern(regexp = "^(privacy|security|retention|usage)$", message = "检查类型无效")
    private String checkType;

    @Schema(description = "检查对象类型：user-用户，merchant-商家，order-订单，system-系统")
    @Pattern(regexp = "^(user|merchant|order|system)$", message = "检查对象类型无效")
    private String targetType;

    @Schema(description = "检查结果：pass-通过，fail-失败，warning-警告")
    @Pattern(regexp = "^(pass|fail|warning)$", message = "检查结果无效")
    private String checkResult;

    @Schema(description = "风险等级：none-无风险，low-低风险，medium-中风险，high-高风险")
    @Pattern(regexp = "^(none|low|medium|high)$", message = "风险等级无效")
    private String riskLevel;

    @Schema(description = "整改状态：pending-待整改，processing-整改中，completed-已完成，ignored-已忽略")
    @Pattern(regexp = "^(pending|processing|completed|ignored)$", message = "整改状态无效")
    private String remediationStatus;

    @Schema(description = "开始时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime startTime;

    @Schema(description = "结束时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime endTime;

    @Schema(description = "分页：页码")
    @Min(value = 1, message = "页码最小为 1")
    private Integer pageNum = 1;

    @Schema(description = "分页：每页数量")
    @Min(value = 1, message = "每页数量最小为 1")
    @Max(value = 100, message = "每页数量最大为 100")
    private Integer pageSize = 10;

    /**
     * 创建数据合规检查请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "创建数据合规检查请求")
    public static class CreateRequest {
        @NotBlank(message = "检查类型不能为空")
        private String checkType;

        @NotBlank(message = "检查对象类型不能为空")
        private String targetType;

        private Long targetId;

        @NotBlank(message = "检查项名称不能为空")
        private String checkItem;

        private Long checkRuleId;

        @NotBlank(message = "检查结果不能为空")
        private String checkResult;

        private String riskLevel;
        private String issueDescription;
        private String remediationSuggestion;

        @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
        private LocalDateTime remediationDeadline;

        private Long inspectorId;
    }

    /**
     * 更新数据合规检查请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "更新数据合规检查请求")
    public static class UpdateRequest {
        @NotNull(message = "ID 不能为空")
        private Long id;

        @Pattern(regexp = "^(pending|processing|completed|ignored)$", message = "整改状态无效")
        private String remediationStatus;

        @Size(max = 1000, message = "整改说明不能超过 1000 字符")
        private String remediationNote;

        private Long responsiblePersonId;

        @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
        private LocalDateTime remediationCompleteTime;
    }

    /**
     * 批量整改请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "批量整改请求")
    public static class BatchRemediationRequest {
        @NotEmpty(message = "ID 列表不能为空")
        private List<Long> ids;

        @NotBlank(message = "整改状态不能为空")
        private String remediationStatus;

        @NotNull(message = "整改负责人 ID 不能为空")
        private Long responsiblePersonId;

        private String remediationNote;
    }
}
