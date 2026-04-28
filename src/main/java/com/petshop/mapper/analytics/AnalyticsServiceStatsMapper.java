package com.petshop.mapper.analytics;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.analytics.AnalyticsServiceStats;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Mapper
public interface AnalyticsServiceStatsMapper extends BaseMapper<AnalyticsServiceStats> {

    @Select("SELECT service_id, service_name, SUM(booking_count) as total_bookings, " +
            "SUM(completed_count) as total_completed, AVG(avg_rating) as avg_rating " +
            "FROM analytics_service_stats " +
            "WHERE stat_date BETWEEN #{startDate} AND #{endDate} " +
            "GROUP BY service_id, service_name " +
            "ORDER BY total_bookings DESC LIMIT #{limit}")
    List<Map<String, Object>> getTopServices(@Param("startDate") LocalDate startDate,
                                              @Param("endDate") LocalDate endDate,
                                              @Param("limit") int limit);

    @Select("SELECT stat_date, SUM(booking_count) as bookings, SUM(completed_count) as completed " +
            "FROM analytics_service_stats " +
            "WHERE stat_date BETWEEN #{startDate} AND #{endDate} " +
            "AND shop_id = #{shopId} " +
            "GROUP BY stat_date ORDER BY stat_date")
    List<Map<String, Object>> getShopServiceTrend(@Param("startDate") LocalDate startDate,
                                                   @Param("endDate") LocalDate endDate,
                                                   @Param("shopId") Long shopId);
}
