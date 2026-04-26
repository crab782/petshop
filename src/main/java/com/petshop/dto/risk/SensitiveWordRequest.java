package com.petshop.dto.risk;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * 敏感词请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "敏感词请求")
public class SensitiveWordRequest {

    @Schema(description = "敏感词 ID")
    private Long id;

    @Schema(description = "敏感词内容")
    private String word;

    @Schema(description = "敏感词分类：politics/pornography/violence/fraud/advertisement/abuse/other")
    @Pattern(regexp = "^(politics|pornography|violence|fraud|advertisement|abuse|other)$", message = "敏感词分类无效")
    private String wordType;

    @Schema(description = "敏感级别：low/medium/high/critical")
    @Pattern(regexp = "^(low|medium|high|critical)$", message = "敏感级别无效")
    private String sensitivityLevel;

    @Schema(description = "状态：enabled/disabled")
    private String status;

    @Schema(description = "关键字搜索")
    private String keyword;

    @Schema(description = "分页：页码")
    @Min(value = 1, message = "页码最小为 1")
    private Integer pageNum = 1;

    @Schema(description = "分页：每页数量")
    @Min(value = 1, message = "每页数量最小为 1")
    @Max(value = 100, message = "每页数量最大为 100")
    private Integer pageSize = 10;

    /**
     * 创建敏感词请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "创建敏感词请求")
    public static class CreateRequest {
        @NotBlank(message = "敏感词内容不能为空")
        @Size(max = 100, message = "敏感词内容不能超过 100 字符")
        private String word;

        @NotBlank(message = "敏感词分类不能为空")
        @Pattern(regexp = "^(politics|pornography|violence|fraud|advertisement|abuse|other)$", message = "敏感词分类无效")
        private String wordType;

        @NotBlank(message = "敏感级别不能为空")
        @Pattern(regexp = "^(low|medium|high|critical)$", message = "敏感级别无效")
        private String sensitivityLevel;

        private String status = "enabled";
    }

    /**
     * 更新敏感词请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "更新敏感词请求")
    public static class UpdateRequest {
        @NotNull(message = "ID 不能为空")
        private Long id;

        @Size(max = 100, message = "敏感词内容不能超过 100 字符")
        private String word;

        @Pattern(regexp = "^(politics|pornography|violence|fraud|advertisement|abuse|other)$", message = "敏感词分类无效")
        private String wordType;

        @Pattern(regexp = "^(low|medium|high|critical)$", message = "敏感级别无效")
        private String sensitivityLevel;

        @Pattern(regexp = "^(enabled|disabled)$", message = "状态无效")
        private String status;
    }

    /**
     * 批量导入请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "批量导入请求")
    public static class BatchImportRequest {
        @NotEmpty(message = "敏感词列表不能为空")
        private List<CreateRequest> words;
    }

    /**
     * 批量操作请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "批量操作请求")
    public static class BatchOperationRequest {
        @NotEmpty(message = "ID 列表不能为空")
        private List<Long> ids;

        @NotBlank(message = "操作类型不能为空")
        @Pattern(regexp = "^(enable|disable|delete)$", message = "操作类型无效")
        private String operation;
    }
}
