package com.petshop.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ProductReviewDTO;
import com.petshop.dto.ProductReviewReplyRequest;
import com.petshop.entity.ProductReview;

import java.util.List;
import java.util.Map;

public interface ProductReviewService {
    
    Page<ProductReviewDTO> getMerchantReviews(Integer merchantId, Integer page, Integer size, 
                                               Integer rating, String startDate, String endDate, 
                                               String keyword, String auditStatus);
    
    ProductReviewDTO getReviewById(Integer reviewId);
    
    boolean replyReview(Integer reviewId, Integer merchantId, String replyContent);
    
    boolean explainReview(Integer reviewId, Integer merchantId, String explanationContent);
    
    boolean auditReview(Integer reviewId, String auditStatus, String rejectReason, Integer auditorId);
    
    boolean deleteReview(Integer reviewId, Integer merchantId);
    
    Map<String, Object> getReviewStatistics(Integer merchantId);
    
    List<Map<String, Object>> getRatingDistribution(Integer merchantId);
    
    List<Map<String, Object>> getReviewTrend(Integer merchantId, String startDate, String endDate);
    
    boolean markAsFlagged(Integer reviewId, String flagReason);
}
