package com.petshop.mapper.marketing;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.marketing.UserMember;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Mapper
@Tag(name = "用户会员 Mapper", description = "用于用户会员的管理和查询")
public interface UserMemberMapper extends BaseMapper<UserMember> {

    @Select("SELECT COUNT(*) FROM marketing_user_member WHERE status = #{status}")
    Long countByStatus(@Param("status") String status);

    @Select("SELECT * FROM marketing_user_member WHERE user_id = #{userId}")
    UserMember selectByUserId(@Param("userId") Long userId);

    @Select("SELECT * FROM marketing_user_member WHERE member_no = #{memberNo}")
    UserMember selectByMemberNo(@Param("memberNo") String memberNo);

    @Update("UPDATE marketing_user_member SET total_points = total_points + #{points}, available_points = available_points + #{points}, updated_at = NOW() WHERE user_id = #{userId}")
    int addPoints(@Param("userId") Long userId, @Param("points") Integer points);

    @Update("UPDATE marketing_user_member SET available_points = available_points - #{points}, used_points = used_points + #{points}, updated_at = NOW() WHERE user_id = #{userId} AND available_points >= #{points}")
    int usePoints(@Param("userId") Long userId, @Param("points") Integer points);

    @Update("UPDATE marketing_user_member SET total_amount = total_amount + #{amount}, total_orders = total_orders + 1, total_paid_amount = total_paid_amount + #{paidAmount}, last_order_time = NOW(), updated_at = NOW() WHERE user_id = #{userId}")
    int updateOrderStats(@Param("userId") Long userId, @Param("amount") BigDecimal amount, @Param("paidAmount") BigDecimal paidAmount);

    @Update("UPDATE marketing_user_member SET level_id = #{levelId}, level_name = #{levelName}, level_rank = #{levelRank}, upgrade_time = NOW(), updated_at = NOW() WHERE user_id = #{userId}")
    int updateLevel(@Param("userId") Long userId, @Param("levelId") Long levelId, @Param("levelName") String levelName, @Param("levelRank") Integer levelRank);

    @Update("UPDATE marketing_user_member SET growth_value = growth_value + #{growth}, updated_at = NOW() WHERE user_id = #{userId}")
    int addGrowthValue(@Param("userId") Long userId, @Param("growth") Integer growth);

    @Select("SELECT level_id, COUNT(*) as count FROM marketing_user_member GROUP BY level_id")
    List<Map<String, Object>> countGroupByLevel();

    @Select("SELECT status, COUNT(*) as count FROM marketing_user_member GROUP BY status")
    List<Map<String, Object>> countGroupByStatus();

    @Select("SELECT DATE(register_time) as date, COUNT(*) as count FROM marketing_user_member WHERE register_time >= #{startDate} AND register_time <= #{endDate} GROUP BY DATE(register_time) ORDER BY date")
    List<Map<String, Object>> countByRegisterDateRange(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);

    @Select("SELECT SUM(total_amount) as total FROM marketing_user_member")
    BigDecimal sumTotalAmount();
}
