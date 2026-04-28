package com.petshop.mapper.analytics;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.analytics.AnalyticsUserBehavior;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Mapper
public interface AnalyticsUserBehaviorMapper extends BaseMapper<AnalyticsUserBehavior> {

    @Select("SELECT behavior_date, SUM(page_views) as total_views, " +
            "SUM(unique_page_views) as unique_views, SUM(session_count) as sessions " +
            "FROM analytics_user_behavior " +
            "WHERE behavior_date BETWEEN #{startDate} AND #{endDate} " +
            "GROUP BY behavior_date ORDER BY behavior_date")
    List<Map<String, Object>> getDailyPageViews(@Param("startDate") LocalDate startDate,
                                                 @Param("endDate") LocalDate endDate);

    @Select("SELECT HOUR(created_at) as hour, DAYOFWEEK(behavior_date) as day_of_week, " +
            "COUNT(*) as active_count " +
            "FROM analytics_user_behavior " +
            "WHERE behavior_date BETWEEN #{startDate} AND #{endDate} " +
            "GROUP BY hour, day_of_week")
    List<Map<String, Object>> getHourlyActivity(@Param("startDate") LocalDate startDate,
                                                 @Param("endDate") LocalDate endDate);
}
