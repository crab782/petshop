package com.petshop.mapper.crm;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.crm.CrmReputationReview;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Mapper
public interface CrmReputationReviewMapper extends BaseMapper<CrmReputationReview> {

    @Select("SELECT * FROM crm_reputation_review WHERE id = #{id}")
    CrmReputationReview selectByIdWithDetails(@Param("id") Integer id);

    @Select("SELECT * FROM crm_reputation_review WHERE review_id = #{reviewId}")
    CrmReputationReview selectByReviewId(@Param("reviewId") Integer reviewId);

    List<CrmReputationReview> selectPageList(Page<CrmReputationReview> page,
                                             @Param("merchantId") Integer merchantId,
                                             @Param("userId") Integer userId,
                                             @Param("verifyStatus") String verifyStatus,
                                             @Param("minRating") Integer minRating,
                                             @Param("maxRating") Integer maxRating,
                                             @Param("startDate") LocalDateTime startDate,
                                             @Param("endDate") LocalDateTime endDate,
                                             @Param("keyword") String keyword);

    @Select("SELECT COUNT(*) FROM crm_reputation_review WHERE verify_status = 'pending'")
    int countPendingReviews();

    @Select("SELECT COUNT(*) FROM crm_reputation_review WHERE verify_status = 'approved'")
    int countApprovedReviews();

    @Select("SELECT COUNT(*) FROM crm_reputation_review WHERE verify_status = 'rejected'")
    int countRejectedReviews();

    @Select("SELECT AVG(rating) FROM crm_reputation_review WHERE verify_status = 'approved'")
    Double getAverageRating();

    List<Map<String, Object>> getRatingDistribution();

    int updateVerifyStatus(@Param("id") Integer id,
                           @Param("verifyStatus") String verifyStatus,
                           @Param("verifyRemark") String verifyRemark,
                           @Param("verifiedBy") Integer verifiedBy);

    int updateIncentiveStatus(@Param("id") Integer id,
                              @Param("isIncentivized") Boolean isIncentivized,
                              @Param("incentiveId") Integer incentiveId,
                              @Param("incentiveAmount") java.math.BigDecimal incentiveAmount);
}
