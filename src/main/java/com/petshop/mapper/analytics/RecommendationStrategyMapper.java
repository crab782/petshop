package com.petshop.mapper.analytics;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.analytics.RecommendationStrategy;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface RecommendationStrategyMapper extends BaseMapper<RecommendationStrategy> {

    @Select("SELECT * FROM recommendation_strategy WHERE status = 'active' ORDER BY priority DESC")
    List<RecommendationStrategy> selectActiveStrategies();

    @Select("SELECT * FROM recommendation_strategy WHERE strategy_code = #{strategyCode}")
    RecommendationStrategy selectByStrategyCode(@Param("strategyCode") String strategyCode);

    @Select("SELECT * FROM recommendation_strategy WHERE apply_scene = #{applyScene} AND status = 'active' ORDER BY priority DESC")
    List<RecommendationStrategy> selectByApplyScene(@Param("applyScene") String applyScene);

    @Select("SELECT * FROM recommendation_strategy WHERE strategy_type = #{strategyType} AND status = 'active' ORDER BY priority DESC")
    List<RecommendationStrategy> selectByStrategyType(@Param("strategyType") String strategyType);

    @Select("SELECT * FROM recommendation_strategy WHERE is_default = true AND status = 'active' LIMIT 1")
    RecommendationStrategy selectDefaultStrategy();

    @Select("SELECT * FROM recommendation_strategy WHERE target_segment_id = #{segmentId} AND status = 'active' ORDER BY priority DESC")
    List<RecommendationStrategy> selectByTargetSegmentId(@Param("segmentId") Integer segmentId);

    @Select("SELECT * FROM recommendation_strategy WHERE ab_test_enabled = true AND status = 'active'")
    List<RecommendationStrategy> selectAbTestStrategies();
}
