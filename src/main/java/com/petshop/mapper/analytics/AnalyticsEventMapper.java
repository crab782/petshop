package com.petshop.mapper.analytics;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.analytics.AnalyticsEvent;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Mapper
public interface AnalyticsEventMapper extends BaseMapper<AnalyticsEvent> {

    @Select("SELECT event_type, COUNT(*) as count FROM analytics_event " +
            "WHERE user_id = #{userId} AND event_time >= #{startTime} AND event_time <= #{endTime} " +
            "GROUP BY event_type ORDER BY count DESC")
    List<Map<String, Object>> countByEventType(@Param("userId") Integer userId,
                                                @Param("startTime") LocalDateTime startTime,
                                                @Param("endTime") LocalDateTime endTime);

    @Select("SELECT DATE(event_time) as date, COUNT(*) as count FROM analytics_event " +
            "WHERE user_id = #{userId} AND event_time >= #{startTime} AND event_time <= #{endTime} " +
            "GROUP BY DATE(event_time) ORDER BY date")
    List<Map<String, Object>> countByDate(@Param("userId") Integer userId,
                                          @Param("startTime") LocalDateTime startTime,
                                          @Param("endTime") LocalDateTime endTime);

    @Select("SELECT COUNT(DISTINCT user_id) FROM analytics_event " +
            "WHERE event_time >= #{startTime} AND event_time <= #{endTime}")
    Long countDistinctUsers(@Param("startTime") LocalDateTime startTime,
                            @Param("endTime") LocalDateTime endTime);

    @Select("SELECT event_name, COUNT(*) as count FROM analytics_event " +
            "WHERE event_type = #{eventType} AND event_time >= #{startTime} AND event_time <= #{endTime} " +
            "GROUP BY event_name ORDER BY count DESC LIMIT #{limit}")
    List<Map<String, Object>> topEventsByType(@Param("eventType") String eventType,
                                               @Param("startTime") LocalDateTime startTime,
                                               @Param("endTime") LocalDateTime endTime,
                                               @Param("limit") Integer limit);

    @Select("SELECT COUNT(*) FROM analytics_event WHERE user_id = #{userId} AND event_type = #{eventType}")
    Long countByUserIdAndEventType(@Param("userId") Integer userId, @Param("eventType") String eventType);

    @Select("SELECT product_id, COUNT(*) as view_count FROM analytics_event " +
            "WHERE event_type = 'view' AND event_name = 'product_view' " +
            "AND event_time >= #{startTime} AND event_time <= #{endTime} " +
            "GROUP BY product_id ORDER BY view_count DESC LIMIT #{limit}")
    List<Map<String, Object>> topViewedProducts(@Param("startTime") LocalDateTime startTime,
                                                 @Param("endTime") LocalDateTime endTime,
                                                 @Param("limit") Integer limit);
}
