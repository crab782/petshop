package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.KnowledgeArticleDTO;
import com.petshop.dto.KnowledgeArticleRequest;
import com.petshop.dto.KnowledgeArticleSearchRequest;
import com.petshop.entity.KnowledgeArticle;
import com.petshop.entity.Pet;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.KnowledgeArticleMapper;
import com.petshop.mapper.PetMapper;
import com.petshop.service.KnowledgeArticleService;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class KnowledgeArticleServiceImpl extends ServiceImpl<KnowledgeArticleMapper, KnowledgeArticle> implements KnowledgeArticleService {

    private final PetMapper petMapper;

    public KnowledgeArticleServiceImpl(PetMapper petMapper) {
        this.petMapper = petMapper;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public KnowledgeArticleDTO publishArticle(KnowledgeArticleRequest request, Long authorId, String authorName) {
        KnowledgeArticle article = new KnowledgeArticle();
        BeanUtils.copyProperties(request, article);
        article.setAuthorId(authorId);
        article.setAuthorName(authorName);
        article.setStatus("published");
        article.setViewCount(0);
        article.setLikeCount(0);
        article.setCommentCount(0);
        article.setFavoriteCount(0);
        article.setIsTop(request.getIsTop() != null ? request.getIsTop() : false);
        article.setIsRecommend(request.getIsRecommend() != null ? request.getIsRecommend() : false);
        article.setPublishTime(LocalDateTime.now());

        if (!StringUtils.hasText(article.getSummary()) && StringUtils.hasText(request.getContent())) {
            String content = request.getContent();
            article.setSummary(content.length() > 200 ? content.substring(0, 200) + "..." : content);
        }

        save(article);
        return toDTO(article);
    }

    @Override
    public Page<KnowledgeArticleDTO> searchArticles(KnowledgeArticleSearchRequest request) {
        Page<KnowledgeArticle> page = new Page<>(request.getPageNum(), request.getPageSize());

        LambdaQueryWrapper<KnowledgeArticle> wrapper = new LambdaQueryWrapper<>();

        wrapper.eq(KnowledgeArticle::getStatus, "published");

        if (StringUtils.hasText(request.getKeyword())) {
            wrapper.and(w -> w.like(KnowledgeArticle::getTitle, request.getKeyword())
                    .or()
                    .like(KnowledgeArticle::getContent, request.getKeyword())
                    .or()
                    .like(KnowledgeArticle::getTags, request.getKeyword())
                    .or()
                    .like(KnowledgeArticle::getSummary, request.getKeyword()));
        }

        if (StringUtils.hasText(request.getCategory())) {
            wrapper.eq(KnowledgeArticle::getCategory, request.getCategory());
        }

        if (StringUtils.hasText(request.getStatus())) {
            wrapper.eq(KnowledgeArticle::getStatus, request.getStatus());
        }

        if (StringUtils.hasText(request.getAuthorName())) {
            wrapper.like(KnowledgeArticle::getAuthorName, request.getAuthorName());
        }

        if (StringUtils.hasText(request.getPetType())) {
            wrapper.eq(KnowledgeArticle::getPetType, request.getPetType());
        }

        if (StringUtils.hasText(request.getPetBreed())) {
            wrapper.like(KnowledgeArticle::getPetBreed, request.getPetBreed());
        }

        if (request.getIsRecommend() != null) {
            wrapper.eq(KnowledgeArticle::getIsRecommend, request.getIsRecommend());
        }

        if ("createdAt".equals(request.getSortBy())) {
            if ("asc".equalsIgnoreCase(request.getSortOrder())) {
                wrapper.orderByAsc(KnowledgeArticle::getCreatedAt);
            } else {
                wrapper.orderByDesc(KnowledgeArticle::getCreatedAt);
            }
        } else if ("viewCount".equals(request.getSortBy())) {
            if ("asc".equalsIgnoreCase(request.getSortOrder())) {
                wrapper.orderByAsc(KnowledgeArticle::getViewCount);
            } else {
                wrapper.orderByDesc(KnowledgeArticle::getViewCount);
            }
        } else if ("likeCount".equals(request.getSortBy())) {
            if ("asc".equalsIgnoreCase(request.getSortOrder())) {
                wrapper.orderByAsc(KnowledgeArticle::getLikeCount);
            } else {
                wrapper.orderByDesc(KnowledgeArticle::getLikeCount);
            }
        } else {
            wrapper.orderByDesc(KnowledgeArticle::getIsTop)
                    .orderByDesc(KnowledgeArticle::getIsRecommend)
                    .orderByDesc(KnowledgeArticle::getCreatedAt);
        }

        Page<KnowledgeArticle> result = page(page, wrapper);

        Page<KnowledgeArticleDTO> dtoPage = new Page<>(result.getCurrent(), result.getSize(), result.getTotal());
        List<KnowledgeArticleDTO> dtoList = result.getRecords().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
        dtoPage.setRecords(dtoList);

        return dtoPage;
    }

    @Override
    public List<KnowledgeArticleDTO> recommendArticles(Long petId) {
        Pet pet = petMapper.selectById(petId);
        if (pet == null) {
            throw new BusinessException("宠物不存在");
        }

        List<KnowledgeArticle> recommendedArticles = new ArrayList<>();

        if (StringUtils.hasText(pet.getType()) || StringUtils.hasText(pet.getBreed())) {
            LambdaQueryWrapper<KnowledgeArticle> wrapper = new LambdaQueryWrapper<>();
            wrapper.eq(KnowledgeArticle::getStatus, "published");

            if (StringUtils.hasText(pet.getType()) && StringUtils.hasText(pet.getBreed())) {
                wrapper.and(w -> w
                        .eq(KnowledgeArticle::getPetType, pet.getType())
                        .or()
                        .like(KnowledgeArticle::getPetBreed, pet.getBreed())
                        .or()
                        .isNull(KnowledgeArticle::getPetType)
                );
            } else if (StringUtils.hasText(pet.getType())) {
                wrapper.and(w -> w
                        .eq(KnowledgeArticle::getPetType, pet.getType())
                        .or()
                        .isNull(KnowledgeArticle::getPetType)
                );
            }

            wrapper.orderByDesc(KnowledgeArticle::getIsRecommend)
                    .orderByDesc(KnowledgeArticle::getViewCount)
                    .orderByDesc(KnowledgeArticle::getLikeCount)
                    .last("LIMIT 10");

            recommendedArticles = list(wrapper);
        }

        if (recommendedArticles.size() < 10) {
            LambdaQueryWrapper<KnowledgeArticle> wrapper = new LambdaQueryWrapper<>();
            wrapper.eq(KnowledgeArticle::getStatus, "published")
                    .eq(KnowledgeArticle::getIsRecommend, true)
                    .orderByDesc(KnowledgeArticle::getViewCount)
                    .orderByDesc(KnowledgeArticle::getLikeCount)
                    .last("LIMIT " + (10 - recommendedArticles.size()));

            List<KnowledgeArticle> generalRecommendations = list(wrapper);
            for (KnowledgeArticle article : generalRecommendations) {
                if (recommendedArticles.stream().noneMatch(a -> a.getId().equals(article.getId()))) {
                    recommendedArticles.add(article);
                }
            }
        }

        return recommendedArticles.stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public KnowledgeArticleDTO getArticleById(Long articleId) {
        KnowledgeArticle article = getById(articleId);
        if (article == null) {
            throw new BusinessException("文章不存在");
        }
        return toDTO(article);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public KnowledgeArticleDTO updateArticle(Long articleId, KnowledgeArticleRequest request, Long userId) {
        KnowledgeArticle article = getById(articleId);
        if (article == null) {
            throw new BusinessException("文章不存在");
        }

        if (!userId.equals(article.getAuthorId())) {
            throw new BusinessException("只有作者可以修改文章");
        }

        article.setTitle(request.getTitle());
        article.setContent(request.getContent());
        article.setSummary(request.getSummary());
        article.setCategory(request.getCategory());
        article.setTags(request.getTags());
        article.setCoverImage(request.getCoverImage());
        article.setIsTop(request.getIsTop());
        article.setIsRecommend(request.getIsRecommend());
        article.setPetType(request.getPetType());
        article.setPetBreed(request.getPetBreed());
        article.setSource(request.getSource());
        article.setSourceUrl(request.getSourceUrl());

        if (!StringUtils.hasText(article.getSummary()) && StringUtils.hasText(request.getContent())) {
            String content = request.getContent();
            article.setSummary(content.length() > 200 ? content.substring(0, 200) + "..." : content);
        }

        updateById(article);
        return toDTO(article);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void deleteArticle(Long articleId, Long userId) {
        KnowledgeArticle article = getById(articleId);
        if (article == null) {
            throw new BusinessException("文章不存在");
        }

        if (!userId.equals(article.getAuthorId())) {
            throw new BusinessException("只有作者可以删除文章");
        }

        removeById(articleId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void incrementViewCount(Long articleId) {
        KnowledgeArticle article = getById(articleId);
        if (article != null) {
            article.setViewCount(article.getViewCount() + 1);
            updateById(article);
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void incrementLikeCount(Long articleId) {
        KnowledgeArticle article = getById(articleId);
        if (article != null) {
            article.setLikeCount(article.getLikeCount() + 1);
            updateById(article);
        }
    }

    private KnowledgeArticleDTO toDTO(KnowledgeArticle article) {
        KnowledgeArticleDTO dto = new KnowledgeArticleDTO();
        BeanUtils.copyProperties(article, dto);
        return dto;
    }
}
