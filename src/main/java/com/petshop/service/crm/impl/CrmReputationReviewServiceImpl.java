package com.petshop.service.crm.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.crm.CrmReputationReview;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.crm.CrmReputationReviewMapper;
import com.petshop.service.crm.CrmReputationReviewService;
import jakarta.annotation.Resource;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
public class CrmReputationReviewServiceImpl implements CrmReputationReviewService {

    @Resource
    private CrmReputationReviewMapper crmReputationReviewMapper;

    @Override
    public Page<CrmReputationReview> getReviewPage(Integer page, Integer size, Integer merchantId, Integer userId,
                                                    String verifyStatus, Integer minRating, Integer maxRating,
                                                    LocalDateTime startDate, LocalDateTime endDate, String keyword) {
        Page<CrmReputationReview> pageParam = new Page<>(page, size);
        List<CrmReputationReview> list = crmReputationReviewMapper.selectPageList(pageParam, merchantId, userId, verifyStatus,
                minRating, maxRating, startDate, endDate, keyword);
        pageParam.setRecords(list);
        return pageParam;
    }

    @Override
    public CrmReputationReview getReviewById(Integer id) {
        CrmReputationReview review = crmReputationReviewMapper.selectByIdWithDetails(id);
        if (review == null) {
            throw new ResourceNotFoundException("评价不存在");
        }
        return review;
    }

    @Override
    public CrmReputationReview getReviewByReviewId(Integer reviewId) {
        return crmReputationReviewMapper.selectByReviewId(reviewId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public CrmReputationReview verifyReview(Integer id, String verifyStatus, String verifyRemark, Integer verifiedBy) {
        CrmReputationReview review = getReviewById(id);
        
        if (!"pending".equals(review.getVerifyStatus())) {
            throw new BadRequestException("该评价已经审核过，不能重复审核");
        }

        review.setVerifyStatus(verifyStatus)
              .setVerifyRemark(verifyRemark)
              .setVerifiedBy(verifiedBy)
              .setVerifiedAt(LocalDateTime.now());

        crmReputationReviewMapper.updateById(review);
        log.info("审核评价成功，ID: {}, 状态：{}", id, verifyStatus);
        return review;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public CrmReputationReview incentivizeReview(Integer id, Integer incentiveId, java.math.BigDecimal incentiveAmount) {
        CrmReputationReview review = getReviewById(id);
        
        if (!"approved".equals(review.getVerifyStatus())) {
            throw new BadRequestException("只有通过审核的评价才能设置激励");
        }

        review.setIsIncentivized(true)
              .setIncentiveId(incentiveId)
              .setIncentiveAmount(incentiveAmount);

        crmReputationReviewMapper.updateById(review);
        log.info("设置评价激励成功，ID: {}, 激励金额：{}", id, incentiveAmount);
        return review;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void deleteReview(Integer id) {
        CrmReputationReview review = getReviewById(id);
        review.setIsDeleted(true);
        crmReputationReviewMapper.updateById(review);
        log.info("删除评价成功，ID: {}", id);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void batchDeleteReviews(List<Integer> ids) {
        for (Integer id : ids) {
            deleteReview(id);
        }
        log.info("批量删除评价成功，数量：{}", ids.size());
    }

    @Override
    public Map<String, Object> getReviewStatistics() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("pendingCount", crmReputationReviewMapper.countPendingReviews());
        stats.put("approvedCount", crmReputationReviewMapper.countApprovedReviews());
        stats.put("rejectedCount", crmReputationReviewMapper.countRejectedReviews());
        stats.put("averageRating", crmReputationReviewMapper.getAverageRating());
        return stats;
    }

    @Override
    public List<Map<String, Object>> getRatingDistribution() {
        return crmReputationReviewMapper.getRatingDistribution();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public CrmReputationReview updateReview(CrmReputationReview review) {
        crmReputationReviewMapper.updateById(review);
        return review;
    }
}
