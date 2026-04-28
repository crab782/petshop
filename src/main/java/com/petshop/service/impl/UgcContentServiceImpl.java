package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.UgcContentInteractionRequest;
import com.petshop.dto.UgcContentRequest;
import com.petshop.entity.UgcContent;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.UgcContentMapper;
import com.petshop.service.UgcContentService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
public class UgcContentServiceImpl implements UgcContentService {

    @Autowired
    private UgcContentMapper ugcContentMapper;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public UgcContent publishContent(UgcContentRequest request, Long userId) {
        UgcContent content = new UgcContent();
        content.setUserId(userId);
        content.setTitle(request.getTitle());
        content.setContent(request.getContent());
        content.setContentType(StringUtils.hasText(request.getContentType()) ? request.getContentType() : "article");
        
        if (request.getMediaUrls() != null && !request.getMediaUrls().isEmpty()) {
            content.setMediaUrls(String.join(",", request.getMediaUrls()));
        }
        
        if (request.getTags() != null && !request.getTags().isEmpty()) {
            content.setTags(String.join(",", request.getTags()));
        }
        
        content.setStatus("pending");
        content.setAuditStatus("pending");
        content.setLikeCount(0);
        content.setCommentCount(0);
        content.setShareCount(0);
        content.setViewCount(0);
        content.setIsTop(false);
        content.setIsHot(false);
        content.setIsRecommend(false);
        content.setPublishedAt(LocalDateTime.now());
        
        ugcContentMapper.insert(content);
        log.info("用户 {} 发布UGC内容成功，内容ID: {}", userId, content.getId());
        
        return content;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean interact(Long contentId, UgcContentInteractionRequest request, Long userId) {
        UgcContent content = ugcContentMapper.selectById(contentId);
        if (content == null) {
            throw new BusinessException("内容不存在");
        }
        
        if (!"approved".equals(content.getAuditStatus())) {
            throw new BusinessException("内容未通过审核，无法互动");
        }
        
        String interactionType = request.getInteractionType();
        
        switch (interactionType) {
            case "like":
                ugcContentMapper.updateLikeCount(contentId, 1);
                log.info("用户 {} 点赞内容 {}", userId, contentId);
                break;
            case "unlike":
                ugcContentMapper.updateLikeCount(contentId, -1);
                log.info("用户 {} 取消点赞内容 {}", userId, contentId);
                break;
            case "comment":
                if (!StringUtils.hasText(request.getCommentContent())) {
                    throw new BusinessException("评论内容不能为空");
                }
                ugcContentMapper.updateCommentCount(contentId, 1);
                log.info("用户 {} 评论内容 {}", userId, contentId);
                break;
            case "share":
                ugcContentMapper.incrementShareCount(contentId);
                log.info("用户 {} 分享内容 {}", userId, contentId);
                break;
            default:
                throw new BusinessException("不支持的互动类型: " + interactionType);
        }
        
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean auditContent(Long contentId, String status, String reason, Long auditorId) {
        UgcContent content = ugcContentMapper.selectById(contentId);
        if (content == null) {
            throw new BusinessException("内容不存在");
        }
        
        if (!Arrays.asList("approved", "rejected").contains(status)) {
            throw new BusinessException("无效的审核状态");
        }
        
        content.setAuditStatus(status);
        content.setAuditReason(reason);
        content.setAuditorId(auditorId);
        content.setAuditTime(LocalDateTime.now());
        
        if ("approved".equals(status)) {
            content.setStatus("published");
        } else {
            content.setStatus("rejected");
        }
        
        int result = ugcContentMapper.updateById(content);
        log.info("审核员 {} 审核 {} 内容 {}，结果: {}", auditorId, contentId, status, result > 0 ? "成功" : "失败");
        
        return result > 0;
    }

    @Override
    public List<UgcContent> getContentsByUserId(Long userId) {
        LambdaQueryWrapper<UgcContent> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(UgcContent::getUserId, userId)
               .orderByDesc(UgcContent::getCreatedAt);
        
        return ugcContentMapper.selectList(wrapper);
    }

    @Override
    public Page<UgcContent> getContents(Integer pageNum, Integer pageSize, String status, String contentType) {
        Page<UgcContent> page = new Page<>(pageNum, pageSize);
        
        LambdaQueryWrapper<UgcContent> wrapper = new LambdaQueryWrapper<>();
        
        if (StringUtils.hasText(status)) {
            wrapper.eq(UgcContent::getStatus, status);
        }
        
        if (StringUtils.hasText(contentType)) {
            wrapper.eq(UgcContent::getContentType, contentType);
        }
        
        wrapper.orderByDesc(UgcContent::getCreatedAt);
        
        return ugcContentMapper.selectPage(page, wrapper);
    }

    @Override
    public UgcContent getContentById(Long contentId) {
        UgcContent content = ugcContentMapper.selectById(contentId);
        if (content == null) {
            throw new BusinessException("内容不存在");
        }
        
        ugcContentMapper.incrementViewCount(contentId);
        
        return content;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean deleteContent(Long contentId, Long userId) {
        UgcContent content = ugcContentMapper.selectById(contentId);
        if (content == null) {
            throw new BusinessException("内容不存在");
        }
        
        if (!content.getUserId().equals(userId)) {
            throw new BusinessException("无权删除此内容");
        }
        
        content.setStatus("deleted");
        int result = ugcContentMapper.updateById(content);
        log.info("用户 {} 删除内容 {}", userId, contentId);
        
        return result > 0;
    }
}
