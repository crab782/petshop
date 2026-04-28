package com.petshop.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "文档搜索结果")
public class DocumentSearchResponse {

    @Schema(description = "搜索关键词")
    private String keyword;

    @Schema(description = "总匹配数")
    private Integer totalMatches;

    @Schema(description = "搜索耗时(毫秒)")
    private Long searchTime;

    @Schema(description = "匹配结果列表")
    private List<SearchMatch> matches;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SearchMatch {
        @Schema(description = "页码")
        private Integer pageNumber;

        @Schema(description = "文本位置 X")
        private Integer positionX;

        @Schema(description = "文本位置 Y")
        private Integer positionY;

        @Schema(description = "匹配文本")
        private String matchedText;

        @Schema(description = "上下文文本")
        private String context;
    }
}
