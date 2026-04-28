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
 * 数据异常请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "数据异常请求")
public class DataAnomalyRequest {

    @Schema(description = "异常记录 ID")
    private Long id;

    @Schema(description = "异常类型：access-访问异常，export-导出异常，modify-修改异常，delete-删除异常，batch-批量操作异常")
    @Pattern(regexp = "^(access|export|modify|delete|batch)$", message = "异常类型无效")
    private String anomalyType;

    @Schema(description = "异常级别：low-低级，medium-中级，high-高级，critical-紧急")
    @Pattern(regexp = "^(low|medium|high|critical)$", message = "异常级别无效")
    private String anomalyLevel;

    @Schema(description = "用户 ID")
    private Long userId;

    @Schema(description = "用户类型：user-用户，merchant-商家，admin-管理员")
    @Pattern(regexp = "^(user|merchant|admin)$", message = "用户类型无效")
    private String userType;

    @Schema(description = "处理状态：pending-待处理，investigating-调查中，processed-已处理，falseAlarm-误报")
    @Pattern(regexp = "^(pending|investigating|processed|falseAlarm)$", message = "处理状态无效")
    private String processStatus;

    @Schema(description = "风险评分范围：最小值")
    @Min(value = 0, message = "风险评分最小为 0")
    private Integer minRiskScore;

    @Schema(description = "风险评分范围：最大值")
    @Max(value = 100, message = "风险评分最大为 100")
    private Integer maxRiskScore;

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
     * 创建数据异常请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "创建数据异常请求")
    public static class CreateRequest {
        @NotBlank(message = "异常类型不能为空")
        private String anomalyType;

        @NotBlank(message = "异常级别不能为空")
        private String anomalyLevel;

        @NotNull(message = "用户 ID 不能为空")
        private Long userId;

        @NotBlank(message = "用户类型不能为空")
        private String userType;

        @NotBlank(message = "异常行为描述不能为空")
        private String anomalyDescription;

        private String involvedModule;
        private String anomalyData;
        private Long ruleId;
        private String ruleName;

        @NotNull(message = "风险评分不能为空")
        @Min(value = 0, message = "风险评分最小为 0")
        @Max(value = 100, message = "风险评分最大为 100")
        private Integer riskScore;
    }

    /**
     * 更新数据异常请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "更新数据异常请求")
    public static class UpdateRequest {
        @NotNull(message = "ID 不能为空")
        private Long id;

        @Pattern(regexp = "^(pending|investigating|processed|falseAlarm)$", message = "处理状态无效")
        private String processStatus;

        @Size(max = 1000, message = "处理说明不能超过 1000 字符")
        private String processNote;

        private Long processorId;
        private Boolean notified;
    }

    /**
     * 批量处理请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "批量处理请求")
    public static class BatchProcessRequest {
        @NotEmpty(message = "ID 列表不能为空")
        private List<Long> ids;

        @NotBlank(message = "处理状态不能为空")
        private String processStatus;

        @NotNull(message = "处理人 ID 不能为空")
        private Long processorId;

        private String processNote;
    }
}
