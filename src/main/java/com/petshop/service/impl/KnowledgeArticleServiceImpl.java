package com.petshop.service.impl;

import com.petshop.service.impl.KnowledgeArticleServiceImpl;


import com.petshop.dto.KnowledgeArticleDTO;
import com.petshop.dto.KnowledgeArticleRequest;
import com.petshop.dto.KnowledgeArticleSearchRequest;
import com.petshop.service.KnowledgeArticleService;


import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import java.util.List;

@Service
public class KnowledgeArticleServiceImpl implements KnowledgeArticleService {

    @Override
    public KnowledgeArticleDTO publishArticle(KnowledgeArticleRequest request, Long authorId, String authorName) {
        return null;
    }

    @Override
    public Page<KnowledgeArticleDTO> searchArticles(KnowledgeArticleSearchRequest request) {
        return new Page<>();
    }

    @Override
    public List<KnowledgeArticleDTO> recommendArticles(Long petId) {
        return List.of();
    }

    @Override
    public KnowledgeArticleDTO getArticleById(Long articleId) {
        return null;
    }

    @Override
    public KnowledgeArticleDTO updateArticle(Long articleId, KnowledgeArticleRequest request, Long userId) {
        return null;
    }

    @Override
    public void deleteArticle(Long articleId, Long userId) {
        // TODO: implement
    }

    @Override
    public void incrementViewCount(Long articleId) {
        // TODO: implement
    }

    @Override
    public void incrementLikeCount(Long articleId) {
        // TODO: implement
    }
}
