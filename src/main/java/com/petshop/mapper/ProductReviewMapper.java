package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.ProductReview;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;
import java.util.Map;

@Mapper
public interface ProductReviewMapper extends BaseMapper<ProductReview> {

    @Select("SELECT " +
            "COUNT(*) as totalReviews, " +
            "AVG(rating) as averageRating, " +
            "SUM(CASE WHEN rating = 5 THEN 1 ELSE 0 END) as fiveStarCount, " +
            "SUM(CASE WHEN rating = 4 THEN 1 ELSE 0 END) as fourStarCount, " +
            "SUM(CASE WHEN rating = 3 THEN 1 ELSE 0 END) as threeStarCount, " +
            "SUM(CASE WHEN rating = 2 THEN 1 ELSE 0 END) as twoStarCount, " +
            "SUM(CASE WHEN rating = 1 THEN 1 ELSE 0 END) as oneStarCount, " +
            "SUM(CASE WHEN reply_status = 'replied' THEN 1 ELSE 0 END) as repliedCount " +
            "FROM product_review " +
            "WHERE merchant_id = #{merchantId} AND status != 'deleted'")
    Map<String, Object> getReviewStatistics(@Param("merchantId") Integer merchantId);

    @Select("SELECT " +
            "rating, " +
            "COUNT(*) as count " +
            "FROM product_review " +
            "WHERE merchant_id = #{merchantId} AND status != 'deleted' " +
            "GROUP BY rating " +
            "ORDER BY rating DESC")
    List<Map<String, Object>> getRatingDistribution(@Param("merchantId") Integer merchantId);

    @Select("SELECT " +
            "DATE(created_at) as date, " +
            "COUNT(*) as count, " +
            "AVG(rating) as avgRating " +
            "FROM product_review " +
            "WHERE merchant_id = #{merchantId} AND status != 'deleted' " +
            "AND created_at >= #{startDate} AND created_at <= #{endDate} " +
            "GROUP BY DATE(created_at) " +
            "ORDER BY date")
    List<Map<String, Object>> getReviewTrend(@Param("merchantId") Integer merchantId,
                                             @Param("startDate") String startDate,
                                             @Param("endDate") String endDate);
}
