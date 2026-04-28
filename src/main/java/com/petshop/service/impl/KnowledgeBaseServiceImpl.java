package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.KnowledgeBaseDTO;
import com.petshop.dto.KnowledgeBaseRequest;
import com.petshop.dto.KnowledgeBaseSearchRequest;
import com.petshop.entity.KnowledgeBase;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.KnowledgeBaseMapper;
import com.petshop.service.KnowledgeBaseService;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class KnowledgeBaseServiceImpl extends ServiceImpl<KnowledgeBaseMapper, KnowledgeBase> implements KnowledgeBaseService {

    @Override
    @Transactional(rollbackFor = Exception.class)
    public KnowledgeBaseDTO createArticle(KnowledgeBaseRequest request, Long authorId, String authorName) {
        KnowledgeBase article = new KnowledgeBase();
        BeanUtils.copyProperties(request, article);
        article.setAuthorId(authorId);
        article.setAuthorName(authorName);
        article.setStatus("draft");
        article.setViewCount(0);
        article.setLikeCount(0);
        article.setIsTop(request.getIsTop() != null ? request.getIsTop() : false);
        
        save(article);
        return toDTO(article);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public KnowledgeBaseDTO updateArticle(Long articleId, KnowledgeBaseRequest request, Long userId) {
        KnowledgeBase article = getById(articleId);
        if (article == null) {
            throw new BusinessException("文章不存在");
        }
        
        if (!userId.equals(article.getAuthorId())) {
            throw new BusinessException("只有作者可以修改文章");
        }
        
        if ("published".equals(article.getStatus())) {
            throw new BusinessException("已发布的文章不能修改");
        }
        
        article.setTitle(request.getTitle());
        article.setContent(request.getContent());
        article.setCategory(request.getCategory());
        article.setTags(request.getTags());
        article.setIsTop(request.getIsTop());
        
        updateById(article);
        return toDTO(article);
    }

    @Override
    public Page<KnowledgeBaseDTO> searchArticles(KnowledgeBaseSearchRequest request) {
        Page<KnowledgeBase> page = new Page<>(request.getPageNum(), request.getPageSize());
        
        LambdaQueryWrapper<KnowledgeBase> wrapper = new LambdaQueryWrapper<>();
        
        if (StringUtils.hasText(request.getKeyword())) {
            wrapper.and(w -> w.like(KnowledgeBase::getTitle, request.getKeyword())
                    .or()
                    .like(KnowledgeBase::getContent, request.getKeyword())
                    .or()
                    .like(KnowledgeBase::getTags, request.getKeyword()));
        }
        
        if (StringUtils.hasText(request.getCategory())) {
            wrapper.eq(KnowledgeBase::getCategory, request.getCategory());
        }
        
        if (StringUtils.hasText(request.getStatus())) {
            wrapper.eq(KnowledgeBase::getStatus, request.getStatus());
        }
        
        if (StringUtils.hasText(request.getAuthorName())) {
            wrapper.like(KnowledgeBase::getAuthorName, request.getAuthorName());
        }
        
        if ("createdAt".equals(request.getSortBy())) {
            if ("asc".equalsIgnoreCase(request.getSortOrder())) {
                wrapper.orderByAsc(KnowledgeBase::getCreatedAt);
            } else {
                wrapper.orderByDesc(KnowledgeBase::getCreatedAt);
            }
        } else if ("viewCount".equals(request.getSortBy())) {
            if ("asc".equalsIgnoreCase(request.getSortOrder())) {
                wrapper.orderByAsc(KnowledgeBase::getViewCount);
            } else {
                wrapper.orderByDesc(KnowledgeBase::getViewCount);
            }
        } else {
            wrapper.orderByDesc(KnowledgeBase::getIsTop)
                   .orderByDesc(KnowledgeBase::getCreatedAt);
        }
        
        Page<KnowledgeBase> result = page(page, wrapper);
        
        Page<KnowledgeBaseDTO> dtoPage = new Page<>(result.getCurrent(), result.getSize(), result.getTotal());
        List<KnowledgeBaseDTO> dtoList = result.getRecords().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
        dtoPage.setRecords(dtoList);
        
        return dtoPage;
    }

    @Override
    public KnowledgeBaseDTO getArticleById(Long articleId) {
        KnowledgeBase article = getById(articleId);
        if (article == null) {
            throw new BusinessException("文章不存在");
        }
        return toDTO(article);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public KnowledgeBaseDTO submitForReview(Long articleId, Long userId) {
        KnowledgeBase article = getById(articleId);
        if (article == null) {
            throw new BusinessException("文章不存在");
        }
        
        if (!userId.equals(article.getAuthorId())) {
            throw new BusinessException("只有作者可以提交审核");
        }
        
        if (!"draft".equals(article.getStatus()) && !"rejected".equals(article.getStatus())) {
            throw new BusinessException("只有草稿或被拒绝的文章可以提交审核");
        }
        
        article.setStatus("pending");
        article.setRejectReason(null);
        updateById(article);
        
        return toDTO(article);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public KnowledgeBaseDTO approveArticle(Long articleId, Long reviewerId, String reviewerName) {
        KnowledgeBase article = getById(articleId);
        if (article == null) {
            throw new BusinessException("文章不存在");
        }
        
        if (!"pending".equals(article.getStatus())) {
            throw new BusinessException("只有待审核的文章可以审核通过");
        }
        
        article.setStatus("published");
        article.setReviewerId(reviewerId);
        article.setReviewerName(reviewerName);
        article.setReviewedAt(LocalDateTime.now());
        article.setRejectReason(null);
        
        updateById(article);
        return toDTO(article);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public KnowledgeBaseDTO rejectArticle(Long articleId, String reason, Long reviewerId, String reviewerName) {
        KnowledgeBase article = getById(articleId);
        if (article == null) {
            throw new BusinessException("文章不存在");
        }
        
        if (!"pending".equals(article.getStatus())) {
            throw new BusinessException("只有待审核的文章可以审核拒绝");
        }
        
        if (!StringUtils.hasText(reason)) {
            throw new BusinessException("拒绝原因不能为空");
        }
        
        article.setStatus("rejected");
        article.setReviewerId(reviewerId);
        article.setReviewerName(reviewerName);
        article.setReviewedAt(LocalDateTime.now());
        article.setRejectReason(reason);
        
        updateById(article);
        return toDTO(article);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void deleteArticle(Long articleId, Long userId) {
        KnowledgeBase article = getById(articleId);
        if (article == null) {
            throw new BusinessException("文章不存在");
        }
        
        if (!userId.equals(article.getAuthorId())) {
            throw new BusinessException("只有作者可以删除文章");
        }
        
        if ("published".equals(article.getStatus())) {
            throw new BusinessException("已发布的文章不能删除");
        }
        
        removeById(articleId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void incrementViewCount(Long articleId) {
        KnowledgeBase article = getById(articleId);
        if (article != null) {
            article.setViewCount(article.getViewCount() + 1);
            updateById(article);
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void incrementLikeCount(Long articleId) {
        KnowledgeBase article = getById(articleId);
        if (article != null) {
            article.setLikeCount(article.getLikeCount() + 1);
            updateById(article);
        }
    }

    private KnowledgeBaseDTO toDTO(KnowledgeBase article) {
        KnowledgeBaseDTO dto = new KnowledgeBaseDTO();
        BeanUtils.copyProperties(article, dto);
        return dto;
    }
}
