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
public class KnowledgeBaseDTO {

    private Long id;

    private String title;

    private String content;

    private String category;

    private String tags;

    private Long authorId;

    private String authorName;

    private String status;

    private Integer viewCount;

    private Integer likeCount;

    private Boolean isTop;

    private String rejectReason;

    private Long reviewerId;

    private String reviewerName;

    private LocalDateTime reviewedAt;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
