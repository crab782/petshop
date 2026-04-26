package com.petshop.dto.risk;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 敏感词 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "敏感词信息")
public class SensitiveWordDTO {

    @Schema(description = "敏感词 ID")
    private Long id;

    @Schema(description = "敏感词内容")
    private String word;

    @Schema(description = "敏感词类型：political-政治，porn-色情，violence-暴力，abuse-辱骂，ad-广告，custom-自定义")
    private String wordType;

    @Schema(description = "敏感级别：low-低级，medium-中级，high-高级")
    private String sensitivityLevel;

    @Schema(description = "匹配模式：exact-精确匹配，fuzzy-模糊匹配，regex-正则匹配")
    private String matchPattern;

    @Schema(description = "替换词")
    private String replacement;

    @Schema(description = "启用状态：true-启用，false-禁用")
    private Boolean enabled;

    @Schema(description = "命中次数")
    private Integer hitCount;

    @Schema(description = "最后命中时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime lastHitTime;

    @Schema(description = "创建人 ID")
    private Long creatorId;

    @Schema(description = "创建时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createTime;

    @Schema(description = "更新人 ID")
    private Long updaterId;

    @Schema(description = "更新时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updateTime;

    /**
     * 敏感词分类统计嵌套类
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class WordCategoryStats {
        @Schema(description = "分类类型")
        private String category;

        @Schema(description = "分类名称")
        private String categoryName;

        @Schema(description = "敏感词数量")
        private Integer wordCount;

        @Schema(description = "命中次数")
        private Integer hitCount;
    }
}
