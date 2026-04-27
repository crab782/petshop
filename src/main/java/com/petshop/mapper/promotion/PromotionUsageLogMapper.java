package com.petshop.mapper.promotion;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.promotion.PromotionUsageLog;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 促销活动使用记录 Mapper
 */
@Mapper
public interface PromotionUsageLogMapper extends BaseMapper<PromotionUsageLog> {

    @Select("SELECT * FROM promotion_usage_log WHERE promotion_type = #{promotionType} AND promotion_id = #{promotionId}")
    List<PromotionUsageLog> selectByPromotion(@Param("promotionType") Integer promotionType, @Param("promotionId") Integer promotionId);

    @Select("SELECT * FROM promotion_usage_log WHERE user_id = #{userId} AND promotion_type = #{promotionType} AND promotion_id = #{promotionId} AND created_at >= #{startTime} AND created_at <= #{endTime}")
    List<PromotionUsageLog> selectUserUsageInPeriod(
        @Param("userId") Integer userId,
        @Param("promotionType") Integer promotionType,
        @Param("promotionId") Integer promotionId,
        @Param("startTime") LocalDateTime startTime,
        @Param("endTime") LocalDateTime endTime
    );

    @Select("SELECT COUNT(*) FROM promotion_usage_log WHERE user_id = #{userId} AND promotion_type = #{promotionType} AND promotion_id = #{promotionId} AND created_at >= #{startTime} AND created_at <= #{endTime}")
    int countUserUsageInPeriod(
        @Param("userId") Integer userId,
        @Param("promotionType") Integer promotionType,
        @Param("promotionId") Integer promotionId,
        @Param("startTime") LocalDateTime startTime,
        @Param("endTime") LocalDateTime endTime
    );

    @Select("SELECT * FROM promotion_usage_log WHERE merchant_id = #{merchantId} ORDER BY created_at DESC LIMIT #{limit}")
    List<PromotionUsageLog> selectRecentUsage(@Param("merchantId") Integer merchantId, @Param("limit") Integer limit);
}
