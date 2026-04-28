package com.petshop.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.KnowledgeBaseDTO;
import com.petshop.dto.KnowledgeBaseRequest;
import com.petshop.dto.KnowledgeBaseSearchRequest;

public interface KnowledgeBaseService {

    KnowledgeBaseDTO createArticle(KnowledgeBaseRequest request, Long authorId, String authorName);

    KnowledgeBaseDTO updateArticle(Long articleId, KnowledgeBaseRequest request, Long userId);

    Page<KnowledgeBaseDTO> searchArticles(KnowledgeBaseSearchRequest request);

    KnowledgeBaseDTO getArticleById(Long articleId);

    KnowledgeBaseDTO submitForReview(Long articleId, Long userId);

    KnowledgeBaseDTO approveArticle(Long articleId, Long reviewerId, String reviewerName);

    KnowledgeBaseDTO rejectArticle(Long articleId, String reason, Long reviewerId, String reviewerName);

    void deleteArticle(Long articleId, Long userId);

    void incrementViewCount(Long articleId);

    void incrementLikeCount(Long articleId);
}
