package com.petshop.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.KnowledgeArticleDTO;
import com.petshop.dto.KnowledgeArticleRequest;
import com.petshop.dto.KnowledgeArticleSearchRequest;

import java.util.List;

public interface KnowledgeArticleService {

    KnowledgeArticleDTO publishArticle(KnowledgeArticleRequest request, Long authorId, String authorName);

    Page<KnowledgeArticleDTO> searchArticles(KnowledgeArticleSearchRequest request);

    List<KnowledgeArticleDTO> recommendArticles(Long petId);

    KnowledgeArticleDTO getArticleById(Long articleId);

    KnowledgeArticleDTO updateArticle(Long articleId, KnowledgeArticleRequest request, Long userId);

    void deleteArticle(Long articleId, Long userId);

    void incrementViewCount(Long articleId);

    void incrementLikeCount(Long articleId);
}
