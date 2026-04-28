package com.petshop.mapper.analytics;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.analytics.AnalyticsBusinessMetrics;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Mapper
public interface AnalyticsBusinessMetricsMapper extends BaseMapper<AnalyticsBusinessMetrics> {

    @Select("SELECT metric_date, SUM(total_orders) as orders, SUM(total_revenue) as revenue, " +
            "SUM(new_users) as new_users, SUM(active_users) as active_users " +
            "FROM analytics_business_metrics " +
            "WHERE metric_date BETWEEN #{startDate} AND #{endDate} " +
            "GROUP BY metric_date ORDER BY metric_date")
    List<Map<String, Object>> getDailyBusinessStats(@Param("startDate") LocalDate startDate,
                                                     @Param("endDate") LocalDate endDate);

    @Select("SELECT shop_id, SUM(total_revenue) as total_revenue, SUM(total_orders) as total_orders " +
            "FROM analytics_business_metrics " +
            "WHERE metric_date BETWEEN #{startDate} AND #{endDate} " +
            "AND shop_id IS NOT NULL " +
            "GROUP BY shop_id " +
            "ORDER BY total_revenue DESC LIMIT #{limit}")
    List<Map<String, Object>> getTopShops(@Param("startDate") LocalDate startDate,
                                           @Param("endDate") LocalDate endDate,
                                           @Param("limit") int limit);
}
