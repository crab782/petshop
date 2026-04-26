package com.petshop.dto.risk;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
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

    @Schema(description = "敏感词类型：political-政治，porn-色情，violence-暴力，abuse-辱骂，ad-广告，custom-自定义")
    @Pattern(regexp = "^(political|porn|violence|abuse|ad|custom)$", message = "敏感词类型无效")
    private String wordType;

    @Schema(description = "敏感级别：low-低级，medium-中级，high-高级")
    @Pattern(regexp = "^(low|medium|high)$", message = "敏感级别无效")
    private String sensitivityLevel;

    @Schema(description = "匹配模式：exact-精确匹配，fuzzy-模糊匹配，regex-正则匹配")
    @Pattern(regexp = "^(exact|fuzzy|regex)$", message = "匹配模式无效")
    private String matchPattern;

    @Schema(description = "启用状态")
    private Boolean enabled;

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

        @NotBlank(message = "敏感词类型不能为空")
        private String wordType;

        @NotBlank(message = "敏感级别不能为空")
        private String sensitivityLevel;

        @NotBlank(message = "匹配模式不能为空")
        private String matchPattern;

        private String replacement;
        private Boolean enabled = true;
        private Long creatorId;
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

        private String wordType;
        private String sensitivityLevel;
        private String matchPattern;
        private String replacement;
        private Boolean enabled;
        private Long updaterId;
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

        @NotNull(message = "创建人 ID 不能为空")
        private Long creatorId;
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

        private Long operatorId;
    }
}
