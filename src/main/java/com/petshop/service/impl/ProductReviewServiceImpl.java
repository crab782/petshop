package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ProductReviewDTO;
import com.petshop.entity.ProductReview;
import com.petshop.entity.ProductReviewTag;
import com.petshop.entity.User;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.ProductReviewMapper;
import com.petshop.mapper.UserMapper;
import com.petshop.service.ProductReviewService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.*;

@Slf4j
@Service
public class ProductReviewServiceImpl implements ProductReviewService {

    @Autowired
    private ProductReviewMapper productReviewMapper;

    @Autowired
    private UserMapper userMapper;

    @Override
    public Page<ProductReviewDTO> getMerchantReviews(Integer merchantId, Integer page, Integer size,
                                                      Integer rating, String startDate, String endDate,
                                                      String keyword, String auditStatus) {
        Page<ProductReview> productReviewPage = new Page<>(page, size);
        
        LambdaQueryWrapper<ProductReview> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ProductReview::getMerchantId, merchantId);
        wrapper.ne(ProductReview::getStatus, "deleted");
        
        if (rating != null) {
            wrapper.eq(ProductReview::getRating, rating);
        }
        
        if (StringUtils.hasText(startDate)) {
            wrapper.ge(ProductReview::getCreatedAt, LocalDateTime.parse(startDate));
        }
        
        if (StringUtils.hasText(endDate)) {
            wrapper.le(ProductReview::getCreatedAt, LocalDateTime.parse(endDate));
        }
        
        if (StringUtils.hasText(keyword)) {
            wrapper.and(w -> w.like(ProductReview::getContent, keyword)
                    .or().like(ProductReview::getReplyContent, keyword));
        }
        
        if (StringUtils.hasText(auditStatus)) {
            wrapper.eq(ProductReview::getAuditStatus, auditStatus);
        }
        
        wrapper.orderByDesc(ProductReview::getCreatedAt);
        
        Page<ProductReview> resultPage = productReviewMapper.selectPage(productReviewPage, wrapper);
        
        List<ProductReviewDTO> dtoList = new ArrayList<>();
        for (ProductReview review : resultPage.getRecords()) {
            ProductReviewDTO dto = convertToDTO(review);
            dtoList.add(dto);
        }
        
        Page<ProductReviewDTO> dtoPage = new Page<>(page, size);
        dtoPage.setTotal(resultPage.getTotal());
        dtoPage.setRecords(dtoList);
        
        return dtoPage;
    }

    @Override
    public ProductReviewDTO getReviewById(Integer reviewId) {
        ProductReview review = productReviewMapper.selectById(reviewId);
        if (review == null) {
            throw new BusinessException("评价不存在");
        }
        return convertToDTO(review);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean replyReview(Integer reviewId, Integer merchantId, String replyContent) {
        ProductReview review = productReviewMapper.selectById(reviewId);
        if (review == null) {
            throw new BusinessException("评价不存在");
        }
        
        if (!review.getMerchantId().equals(merchantId)) {
            throw new BusinessException("无权操作此评价");
        }
        
        review.setReplyContent(replyContent);
        review.setReplyTime(LocalDateTime.now());
        review.setReplyStatus("replied");
        
        return productReviewMapper.updateById(review) > 0;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean explainReview(Integer reviewId, Integer merchantId, String explanationContent) {
        ProductReview review = productReviewMapper.selectById(reviewId);
        if (review == null) {
            throw new BusinessException("评价不存在");
        }
        
        if (!review.getMerchantId().equals(merchantId)) {
            throw new BusinessException("无权操作此评价");
        }
        
        review.setExplanationContent(explanationContent);
        review.setExplanationTime(LocalDateTime.now());
        review.setReplyStatus("explained");
        
        return productReviewMapper.updateById(review) > 0;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean auditReview(Integer reviewId, String auditStatus, String rejectReason, Integer auditorId) {
        ProductReview review = productReviewMapper.selectById(reviewId);
        if (review == null) {
            throw new BusinessException("评价不存在");
        }
        
        review.setAuditStatus(auditStatus);
        review.setAuditTime(LocalDateTime.now());
        
        if ("rejected".equals(auditStatus)) {
            review.setAuditRejectReason(rejectReason);
            review.setStatus("rejected");
        } else if ("approved".equals(auditStatus)) {
            review.setStatus("approved");
        }
        
        return productReviewMapper.updateById(review) > 0;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean deleteReview(Integer reviewId, Integer merchantId) {
        ProductReview review = productReviewMapper.selectById(reviewId);
        if (review == null) {
            throw new BusinessException("评价不存在");
        }
        
        if (!review.getMerchantId().equals(merchantId)) {
            throw new BusinessException("无权操作此评价");
        }
        
        review.setStatus("deleted");
        return productReviewMapper.updateById(review) > 0;
    }

    @Override
    public Map<String, Object> getReviewStatistics(Integer merchantId) {
        Map<String, Object> stats = productReviewMapper.getReviewStatistics(merchantId);
        
        Map<String, Object> result = new HashMap<>();
        result.put("totalReviews", stats.getOrDefault("totalReviews", 0L));
        result.put("averageRating", stats.getOrDefault("averageRating", 0.0));
        result.put("fiveStarCount", stats.getOrDefault("fiveStarCount", 0L));
        result.put("fourStarCount", stats.getOrDefault("fourStarCount", 0L));
        result.put("threeStarCount", stats.getOrDefault("threeStarCount", 0L));
        result.put("twoStarCount", stats.getOrDefault("twoStarCount", 0L));
        result.put("oneStarCount", stats.getOrDefault("oneStarCount", 0L));
        result.put("repliedCount", stats.getOrDefault("repliedCount", 0L));
        
        Long total = (Long) stats.getOrDefault("totalReviews", 0L);
        if (total > 0) {
            result.put("positiveRate", ((Long) stats.getOrDefault("fiveStarCount", 0L) + 
                                       (Long) stats.getOrDefault("fourStarCount", 0L)) * 100.0 / total);
            result.put("replyRate", (Long) stats.getOrDefault("repliedCount", 0L) * 100.0 / total);
        } else {
            result.put("positiveRate", 0.0);
            result.put("replyRate", 0.0);
        }
        
        return result;
    }

    @Override
    public List<Map<String, Object>> getRatingDistribution(Integer merchantId) {
        return productReviewMapper.getRatingDistribution(merchantId);
    }

    @Override
    public List<Map<String, Object>> getReviewTrend(Integer merchantId, String startDate, String endDate) {
        return productReviewMapper.getReviewTrend(merchantId, startDate, endDate);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean markAsFlagged(Integer reviewId, String flagReason) {
        ProductReview review = productReviewMapper.selectById(reviewId);
        if (review == null) {
            throw new BusinessException("评价不存在");
        }
        
        review.setIsFlagged(true);
        review.setFlagReason(flagReason);
        review.setAuditStatus("pending");
        
        return productReviewMapper.updateById(review) > 0;
    }

    private ProductReviewDTO convertToDTO(ProductReview review) {
        ProductReviewDTO dto = new ProductReviewDTO();
        BeanUtils.copyProperties(review, dto);
        
        if (review.getUserId() != null) {
            User user = userMapper.selectById(review.getUserId());
            if (user != null) {
                dto.setUserName(review.getIsAnonymous() ? "匿名用户" : user.getUsername());
                dto.setUserAvatar(review.getIsAnonymous() ? null : user.getAvatar());
            }
        }
        
        return dto;
    }
}
