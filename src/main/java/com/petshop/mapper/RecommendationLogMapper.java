package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.RecommendationLog;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Mapper
public interface RecommendationLogMapper extends BaseMapper<RecommendationLog> {

    @Select("SELECT product_id, COUNT(*) as click_count FROM recommendation_log " +
            "WHERE user_id = #{userId} AND clicked = true " +
            "AND created_at BETWEEN #{startTime} AND #{endTime} " +
            "GROUP BY product_id ORDER BY click_count DESC")
    List<Map<String, Object>> findUserClickedProducts(
            @Param("userId") Long userId,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    @Select("SELECT product_id, COUNT(*) as purchase_count FROM recommendation_log " +
            "WHERE user_id = #{userId} AND purchased = true " +
            "AND created_at BETWEEN #{startTime} AND #{endTime} " +
            "GROUP BY product_id ORDER BY purchase_count DESC")
    List<Map<String, Object>> findUserPurchasedProducts(
            @Param("userId") Long userId,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    @Select("SELECT algorithm_type, COUNT(*) as total, " +
            "SUM(CASE WHEN clicked = true THEN 1 ELSE 0 END) as click_count, " +
            "SUM(CASE WHEN purchased = true THEN 1 ELSE 0 END) as purchase_count " +
            "FROM recommendation_log " +
            "WHERE created_at BETWEEN #{startTime} AND #{endTime} " +
            "GROUP BY algorithm_type")
    List<Map<String, Object>> getAlgorithmEffectStats(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    @Select("SELECT r.product_id, p.name as product_name, p.category, " +
            "COUNT(DISTINCT r.user_id) as user_count " +
            "FROM recommendation_log r " +
            "LEFT JOIN product p ON r.product_id = p.id " +
            "WHERE r.purchased = true " +
            "AND r.created_at BETWEEN #{startTime} AND #{endTime} " +
            "GROUP BY r.product_id, p.name, p.category " +
            "ORDER BY user_count DESC " +
            "LIMIT #{limit}")
    List<Map<String, Object>> findPopularProducts(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime,
            @Param("limit") int limit);
}
