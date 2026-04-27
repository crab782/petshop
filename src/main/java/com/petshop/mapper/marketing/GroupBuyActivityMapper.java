package com.petshop.mapper.marketing;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.marketing.GroupBuyActivity;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Mapper
@Tag(name = "拼团活动 Mapper", description = "用于拼团活动的管理和查询")
public interface GroupBuyActivityMapper extends BaseMapper<GroupBuyActivity> {

    @Select("SELECT COUNT(*) FROM marketing_group_buy_activity WHERE status = #{status} AND deleted = 0")
    Long countByStatus(@Param("status") String status);

    @Select("SELECT * FROM marketing_group_buy_activity WHERE status = 'ongoing' AND deleted = 0 AND start_time <= NOW() AND end_time >= NOW() ORDER BY sort_order ASC, recommend_weight DESC")
    List<GroupBuyActivity> selectOngoingActivities();

    @Select("SELECT * FROM marketing_group_buy_activity WHERE status = 'upcoming' AND deleted = 0 AND start_time > NOW() ORDER BY start_time ASC")
    List<GroupBuyActivity> selectUpcomingActivities();

    @Update("UPDATE marketing_group_buy_activity SET sold_quantity = sold_quantity + #{quantity}, updated_at = NOW() WHERE id = #{id} AND sold_quantity + #{quantity} <= total_quantity")
    int incrementSoldQuantity(@Param("id") Long id, @Param("quantity") Integer quantity);

    @Select("SELECT status, COUNT(*) as count FROM marketing_group_buy_activity WHERE deleted = 0 GROUP BY status")
    List<Map<String, Object>> countGroupByStatus();

    @Select("SELECT DATE(start_time) as date, COUNT(*) as count FROM marketing_group_buy_activity WHERE deleted = 0 AND start_time >= #{startDate} AND start_time <= #{endDate} GROUP BY DATE(start_time) ORDER BY date")
    List<Map<String, Object>> countByDateRange(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);

    @Select("SELECT group_type, COUNT(*) as count FROM marketing_group_buy_activity WHERE deleted = 0 GROUP BY group_type")
    List<Map<String, Object>> countGroupByType();

    @Select("SELECT merchant_id, COUNT(*) as count FROM marketing_group_buy_activity WHERE deleted = 0 GROUP BY merchant_id ORDER BY count DESC LIMIT #{limit}")
    List<Map<String, Object>> topMerchants(@Param("limit") Integer limit);
}
