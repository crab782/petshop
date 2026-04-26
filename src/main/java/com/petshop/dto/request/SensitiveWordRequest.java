package com.petshop.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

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
    @NotBlank(message = "敏感词内容不能为空")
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

    @Schema(description = "替换词")
    private String replacement;

    @Schema(description = "启用状态")
    private Boolean enabled;

    @Schema(description = "关键字搜索")
    private String keyword;

    @Schema(description = "分页：页码")
    private Integer pageNum = 1;

    @Schema(description = "分页：每页数量")
    private Integer pageSize = 10;
}
