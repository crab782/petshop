package com.petshop.service.crm.impl;

import com.petshop.service.crm.CrmReputationReviewService;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.crm.CrmReputationReview;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class CrmReputationReviewServiceImpl implements CrmReputationReviewService {

    @Override
    public Page<CrmReputationReview> getReviewPage(Integer page, Integer size, Integer merchantId, Integer userId,
                                            String verifyStatus, Integer minRating, Integer maxRating,
                                            LocalDateTime startDate, LocalDateTime endDate, String keyword) {
        return null;
    }

    @Override
    public CrmReputationReview getReviewById(Integer id) {
        return null;
    }

    @Override
    public CrmReputationReview getReviewByReviewId(Integer reviewId) {
        return null;
    }

    @Override
    public CrmReputationReview verifyReview(Integer id, String verifyStatus, String verifyRemark, Integer verifiedBy) {
        return null;
    }

    @Override
    public CrmReputationReview incentivizeReview(Integer id, Integer incentiveId, java.math.BigDecimal incentiveAmount) {
        return null;
    }

    @Override
    public void deleteReview(Integer id) {
        // TODO
    }

    @Override
    public void batchDeleteReviews(List<Integer> ids) {
        // TODO
    }

    @Override
    public Map<String, Object> getReviewStatistics() {
        return Map.of();
    }

    @Override
    public List<Map<String, Object>> getRatingDistribution() {
        return List.of();
    }

    @Override
    public CrmReputationReview updateReview(CrmReputationReview review) {
        return null;
    }

}