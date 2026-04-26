package com.petshop.service.crm;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.crm.CrmReputationReview;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public interface CrmReputationReviewService {

    Page<CrmReputationReview> getReviewPage(Integer page, Integer size, Integer merchantId, Integer userId,
                                            String verifyStatus, Integer minRating, Integer maxRating,
                                            LocalDateTime startDate, LocalDateTime endDate, String keyword);

    CrmReputationReview getReviewById(Integer id);

    CrmReputationReview getReviewByReviewId(Integer reviewId);

    CrmReputationReview verifyReview(Integer id, String verifyStatus, String verifyRemark, Integer verifiedBy);

    CrmReputationReview incentivizeReview(Integer id, Integer incentiveId, java.math.BigDecimal incentiveAmount);

    void deleteReview(Integer id);

    void batchDeleteReviews(List<Integer> ids);

    Map<String, Object> getReviewStatistics();

    List<Map<String, Object>> getRatingDistribution();

    CrmReputationReview updateReview(CrmReputationReview review);
}
