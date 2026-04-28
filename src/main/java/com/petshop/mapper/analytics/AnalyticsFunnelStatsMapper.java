package com.petshop.mapper.analytics;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.analytics.AnalyticsFunnelStats;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Mapper
public interface AnalyticsFunnelStatsMapper extends BaseMapper<AnalyticsFunnelStats> {

    @Select("SELECT step_name, step_order, SUM(user_count) as user_count, " +
            "AVG(conversion_rate) as conversion_rate, AVG(drop_off_rate) as drop_off_rate " +
            "FROM analytics_funnel_stats " +
            "WHERE funnel_id = #{funnelId} " +
            "AND stat_date BETWEEN #{startDate} AND #{endDate} " +
            "GROUP BY step_name, step_order ORDER BY step_order")
    List<Map<String, Object>> getFunnelSteps(@Param("funnelId") Long funnelId,
                                              @Param("startDate") LocalDate startDate,
                                              @Param("endDate") LocalDate endDate);
}
