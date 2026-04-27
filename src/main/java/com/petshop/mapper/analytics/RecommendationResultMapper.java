package com.petshop.mapper.analytics;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.analytics.RecommendationResult;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Mapper
public interface RecommendationResultMapper extends BaseMapper<RecommendationResult> {

    @Select("SELECT * FROM recommendation_result WHERE user_id = #{userId} ORDER BY score DESC LIMIT #{limit}")
    List<RecommendationResult> selectTopByUserId(@Param("userId") Integer userId, @Param("limit") Integer limit);

    @Select("SELECT * FROM recommendation_result WHERE user_id = #{userId} AND strategy_id = #{strategyId} ORDER BY score DESC")
    List<RecommendationResult> selectByUserIdAndStrategyId(@Param("userId") Integer userId, @Param("strategyId") Integer strategyId);

    @Select("SELECT * FROM recommendation_result WHERE user_id = #{userId} AND recommend_type = #{recommendType} ORDER BY score DESC LIMIT #{limit}")
    List<RecommendationResult> selectByUserIdAndRecommendType(@Param("userId") Integer userId,
                                                               @Param("recommendType") String recommendType,
                                                               @Param("limit") Integer limit);

    @Update("UPDATE recommendation_result SET is_exposed = true, exposed_at = NOW() WHERE id = #{id}")
    int markAsExposed(@Param("id") Long id);

    @Update("UPDATE recommendation_result SET is_clicked = true, clicked_at = NOW() WHERE id = #{id}")
    int markAsClicked(@Param("id") Long id);

    @Update("UPDATE recommendation_result SET is_converted = true, converted_at = NOW(), conversion_type = #{conversionType}, conversion_order_id = #{orderId}, conversion_amount = #{amount} WHERE id = #{id}")
    int markAsConverted(@Param("id") Long id, @Param("conversionType") String conversionType,
                        @Param("orderId") Integer orderId, @Param("amount") BigDecimal amount);

    @Select("SELECT COUNT(*) as total, SUM(CASE WHEN is_clicked THEN 1 ELSE 0 END) as clicked, " +
            "SUM(CASE WHEN is_converted THEN 1 ELSE 0 END) as converted " +
            "FROM recommendation_result WHERE strategy_id = #{strategyId} AND created_at >= #{startTime} AND created_at <= #{endTime}")
    Map<String, Object> getStrategyStats(@Param("strategyId") Integer strategyId,
                                         @Param("startTime") LocalDateTime startTime,
                                         @Param("endTime") LocalDateTime endTime);

    @Select("SELECT recommend_item_id, COUNT(*) as recommend_count, " +
            "SUM(CASE WHEN is_clicked THEN 1 ELSE 0 END) as click_count, " +
            "SUM(CASE WHEN is_converted THEN 1 ELSE 0 END) as convert_count " +
            "FROM recommendation_result WHERE strategy_id = #{strategyId} " +
            "GROUP BY recommend_item_id ORDER BY recommend_count DESC LIMIT #{limit}")
    List<Map<String, Object>> topRecommendedItems(@Param("strategyId") Integer strategyId, @Param("limit") Integer limit);

    @Select("SELECT * FROM recommendation_result WHERE batch_id = #{batchId} ORDER BY rank_position ASC")
    List<RecommendationResult> selectByBatchId(@Param("batchId") String batchId);

    @Select("SELECT AVG(score) FROM recommendation_result WHERE strategy_id = #{strategyId}")
    BigDecimal getAverageScore(@Param("strategyId") Integer strategyId);
}
