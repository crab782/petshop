package com.petshop.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "文档搜索请求")
public class DocumentSearchRequest {

    @Schema(description = "预览 ID")
    private Long previewId;

    @Schema(description = "搜索关键词")
    private String keyword;

    @Schema(description = "起始页码")
    private Integer startPage;

    @Schema(description = "结束页码")
    private Integer endPage;

    @Schema(description = "是否区分大小写")
    private Boolean caseSensitive;

    @Schema(description = "是否全词匹配")
    private Boolean wholeWord;
}
