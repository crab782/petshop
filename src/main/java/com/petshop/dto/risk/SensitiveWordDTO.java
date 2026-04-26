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

    @Schema(description = "敏感词分类：politics/pornography/violence/fraud/advertisement/abuse/other")
    private String category;

    @Schema(description = "敏感级别：low/medium/high/critical")
    private String level;

    @Schema(description = "状态：enabled/disabled")
    private String status;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;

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
    }
}
