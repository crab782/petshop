package com.petshop.mapper.marketing;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.marketing.UserCoupon;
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
@Tag(name = "用户优惠券 Mapper", description = "用于用户优惠券的管理和查询")
public interface UserCouponMapper extends BaseMapper<UserCoupon> {

    @Select("SELECT COUNT(*) FROM marketing_user_coupon WHERE user_id = #{userId} AND status = #{status}")
    Long countByUserIdAndStatus(@Param("userId") Long userId, @Param("status") String status);

    @Select("SELECT * FROM marketing_user_coupon WHERE user_id = #{userId} AND status = 'unused' AND valid_start_time <= NOW() AND valid_end_time >= NOW() ORDER BY valid_end_time ASC")
    List<UserCoupon> selectAvailableByUserId(@Param("userId") Long userId);

    @Select("SELECT * FROM marketing_user_coupon WHERE user_id = #{userId} AND status = 'unused' AND valid_end_time < NOW()")
    List<UserCoupon> selectExpiredByUserId(@Param("userId") Long userId);

    @Update("UPDATE marketing_user_coupon SET status = 'used', use_time = NOW(), order_id = #{orderId}, order_no = #{orderNo}, order_amount = #{orderAmount}, discount_amount = #{discountAmount}, updated_at = NOW() WHERE id = #{id} AND status = 'unused'")
    int useCoupon(@Param("id") Long id, @Param("orderId") Long orderId, @Param("orderNo") String orderNo, @Param("orderAmount") BigDecimal orderAmount, @Param("discountAmount") BigDecimal discountAmount);

    @Update("UPDATE marketing_user_coupon SET status = 'expired', updated_at = NOW() WHERE status = 'unused' AND valid_end_time < NOW()")
    int batchExpireCoupons();

    @Select("SELECT status, COUNT(*) as count FROM marketing_user_coupon GROUP BY status")
    List<Map<String, Object>> countGroupByStatus();

    @Select("SELECT DATE(receive_time) as date, COUNT(*) as count FROM marketing_user_coupon WHERE receive_time >= #{startDate} AND receive_time <= #{endDate} GROUP BY DATE(receive_time) ORDER BY date")
    List<Map<String, Object>> countByReceiveDateRange(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);

    @Select("SELECT DATE(use_time) as date, COUNT(*) as count, SUM(discount_amount) as total_discount FROM marketing_user_coupon WHERE status = 'used' AND use_time >= #{startDate} AND use_time <= #{endDate} GROUP BY DATE(use_time) ORDER BY date")
    List<Map<String, Object>> countByUseDateRange(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);
}
