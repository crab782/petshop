package com.petshop.mapper.marketing;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.marketing.LiveActivity;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Mapper
@Tag(name = "直播活动 Mapper", description = "用于直播活动的管理和查询")
public interface LiveActivityMapper extends BaseMapper<LiveActivity> {

    @Select("SELECT COUNT(*) FROM marketing_live_activity WHERE status = #{status} AND deleted = 0")
    Long countByStatus(@Param("status") String status);

    @Select("SELECT * FROM marketing_live_activity WHERE status = 'living' AND deleted = 0 ORDER BY recommend_weight DESC, view_count DESC")
    List<LiveActivity> selectLivingActivities();

    @Select("SELECT * FROM marketing_live_activity WHERE status = 'scheduled' AND deleted = 0 AND scheduled_start_time > NOW() ORDER BY scheduled_start_time ASC")
    List<LiveActivity> selectScheduledActivities();

    @Select("SELECT * FROM marketing_live_activity WHERE status = 'ended' AND deleted = 0 AND replay_enabled = 1 ORDER BY actual_end_time DESC")
    List<LiveActivity> selectReplayActivities();

    @Update("UPDATE marketing_live_activity SET view_count = view_count + 1, updated_at = NOW() WHERE id = #{id}")
    int incrementViewCount(@Param("id") Long id);

    @Update("UPDATE marketing_live_activity SET like_count = like_count + 1, updated_at = NOW() WHERE id = #{id}")
    int incrementLikeCount(@Param("id") Long id);

    @Update("UPDATE marketing_live_activity SET comment_count = comment_count + 1, updated_at = NOW() WHERE id = #{id}")
    int incrementCommentCount(@Param("id") Long id);

    @Update("UPDATE marketing_live_activity SET share_count = share_count + 1, updated_at = NOW() WHERE id = #{id}")
    int incrementShareCount(@Param("id") Long id);

    @Select("SELECT status, COUNT(*) as count FROM marketing_live_activity WHERE deleted = 0 GROUP BY status")
    List<Map<String, Object>> countGroupByStatus();

    @Select("SELECT DATE(scheduled_start_time) as date, COUNT(*) as count FROM marketing_live_activity WHERE deleted = 0 AND scheduled_start_time >= #{startDate} AND scheduled_start_time <= #{endDate} GROUP BY DATE(scheduled_start_time) ORDER BY date")
    List<Map<String, Object>> countByDateRange(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);

    @Select("SELECT merchant_id, COUNT(*) as count, SUM(view_count) as total_views FROM marketing_live_activity WHERE deleted = 0 GROUP BY merchant_id ORDER BY total_views DESC LIMIT #{limit}")
    List<Map<String, Object>> topMerchants(@Param("limit") Integer limit);
}
