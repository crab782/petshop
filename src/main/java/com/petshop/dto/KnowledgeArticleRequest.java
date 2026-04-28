package com.petshop.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class KnowledgeArticleRequest {

    @NotBlank(message = "文章标题不能为空")
    @Size(max = 200, message = "标题长度不能超过200个字符")
    private String title;

    @NotBlank(message = "文章内容不能为空")
    private String content;

    @Size(max = 500, message = "摘要长度不能超过500个字符")
    private String summary;

    @Size(max = 50, message = "分类长度不能超过50个字符")
    private String category;

    @Size(max = 500, message = "标签长度不能超过500个字符")
    private String tags;

    @Size(max = 500, message = "封面图片URL长度不能超过500个字符")
    private String coverImage;

    private Boolean isTop = false;

    private Boolean isRecommend = false;

    @Size(max = 50, message = "宠物类型长度不能超过50个字符")
    private String petType;

    @Size(max = 100, message = "宠物品种长度不能超过100个字符")
    private String petBreed;

    @Size(max = 100, message = "来源长度不能超过100个字符")
    private String source;

    @Size(max = 500, message = "来源URL长度不能超过500个字符")
    private String sourceUrl;
}
