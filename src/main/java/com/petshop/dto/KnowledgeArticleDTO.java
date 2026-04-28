package com.petshop.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class KnowledgeArticleDTO {

    private Long id;

    private String title;

    private String content;

    private String summary;

    private String category;

    private String tags;

    private String coverImage;

    private Long authorId;

    private String authorName;

    private String status;

    private Integer viewCount;

    private Integer likeCount;

    private Integer commentCount;

    private Integer favoriteCount;

    private Boolean isTop;

    private Boolean isRecommend;

    private String petType;

    private String petBreed;

    private String source;

    private String sourceUrl;

    private LocalDateTime publishTime;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
