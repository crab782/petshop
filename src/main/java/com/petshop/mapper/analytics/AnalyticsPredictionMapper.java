package com.petshop.mapper.analytics;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.analytics.AnalyticsPrediction;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Mapper
public interface AnalyticsPredictionMapper extends BaseMapper<AnalyticsPrediction> {

    @Select("SELECT target_date, predicted_value, confidence_lower, confidence_upper " +
            "FROM analytics_predictions " +
            "WHERE prediction_type = #{predictionType} " +
            "AND target_date BETWEEN #{startDate} AND #{endDate} " +
            "AND algorithm = #{algorithm} " +
            "ORDER BY target_date")
    List<Map<String, Object>> getPredictions(@Param("predictionType") String predictionType,
                                              @Param("startDate") LocalDate startDate,
                                              @Param("endDate") LocalDate endDate,
                                              @Param("algorithm") String algorithm);
}
