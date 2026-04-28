package com.petshop.mapper.analytics;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.analytics.AnalyticsDailyStats;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Mapper
public interface AnalyticsDailyStatsMapper extends BaseMapper<AnalyticsDailyStats> {

    @Select("SELECT dimension_value, SUM(metric_value) as total_value " +
            "FROM analytics_daily_stats " +
            "WHERE stat_date BETWEEN #{startDate} AND #{endDate} " +
            "AND stat_type = #{statType} " +
            "AND dimension_key = #{dimensionKey} " +
            "GROUP BY dimension_value " +
            "ORDER BY total_value DESC " +
            "LIMIT #{limit}")
    List<Map<String, Object>> getTopDimensions(@Param("startDate") LocalDate startDate,
                                                @Param("endDate") LocalDate endDate,
                                                @Param("statType") String statType,
                                                @Param("dimensionKey") String dimensionKey,
                                                @Param("limit") int limit);

    @Select("SELECT stat_date, metric_name, SUM(metric_value) as total_value " +
            "FROM analytics_daily_stats " +
            "WHERE stat_date BETWEEN #{startDate} AND #{endDate} " +
            "AND stat_type = #{statType} " +
            "GROUP BY stat_date, metric_name " +
            "ORDER BY stat_date")
    List<Map<String, Object>> getTrendData(@Param("startDate") LocalDate startDate,
                                            @Param("endDate") LocalDate endDate,
                                            @Param("statType") String statType);
}
