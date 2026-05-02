package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.Review;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;
import java.util.Map;

@Mapper
public interface ReviewMapper extends BaseMapper<Review> {
    
    @Select("SELECT AVG(rating) FROM `review` WHERE merchant_id = #{merchantId}")
    Double getAverageRatingByMerchantId(@Param("merchantId") Integer merchantId);
    
    @Select("SELECT AVG(rating) FROM `review`")
    Double getAverageRating();

    @Select("SELECT rating, COUNT(*) as count FROM `review` WHERE merchant_id = #{merchantId} GROUP BY rating")
    List<Map<String, Object>> getRatingDistributionByMerchantId(@Param("merchantId") Integer merchantId);

    @Select("<script>" +
            "SELECT id, user_id, merchant_id, service_id, appointment_id, rating, comment, status, created_at " +
            "FROM `review` WHERE id IN " +
            "<foreach collection='ids' item='id' open='(' separator=',' close=')'>" +
            "#{id}" +
            "</foreach>" +
            "</script>")
    List<Review> selectByIds(@Param("ids") List<Integer> ids);

    @Select("SELECT COUNT(*) FROM `review` WHERE merchant_id = #{merchantId}")
    Long countByMerchantId(@Param("merchantId") Integer merchantId);
}
