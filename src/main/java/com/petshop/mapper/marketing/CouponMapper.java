package com.petshop.mapper.marketing;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.marketing.Coupon;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Mapper
@Tag(name = "优惠券 Mapper", description = "用于优惠券的管理和查询")
public interface CouponMapper extends BaseMapper<Coupon> {

    @Select("SELECT COUNT(*) FROM marketing_coupon WHERE status = #{status} AND deleted = 0")
    Long countByStatus(@Param("status") String status);

    @Select("SELECT COUNT(*) FROM marketing_coupon WHERE coupon_type = #{couponType} AND deleted = 0")
    Long countByCouponType(@Param("couponType") String couponType);

    @Select("SELECT * FROM marketing_coupon WHERE coupon_code = #{couponCode} AND deleted = 0")
    Coupon selectByCouponCode(@Param("couponCode") String couponCode);

    @Update("UPDATE marketing_coupon SET used_quantity = used_quantity + 1, updated_at = NOW() WHERE id = #{id} AND used_quantity < total_quantity")
    int incrementUsedQuantity(@Param("id") Long id);

    @Select("SELECT * FROM marketing_coupon WHERE status = 'active' AND deleted = 0 AND valid_start_time <= NOW() AND valid_end_time >= NOW() ORDER BY priority DESC, created_at DESC")
    List<Coupon> selectActiveCoupons();

    @Select("SELECT coupon_type, COUNT(*) as count FROM marketing_coupon WHERE deleted = 0 GROUP BY coupon_type")
    List<Map<String, Object>> countGroupByCouponType();

    @Select("SELECT DATE(created_at) as date, COUNT(*) as count FROM marketing_coupon WHERE deleted = 0 AND created_at >= #{startDate} AND created_at <= #{endDate} GROUP BY DATE(created_at) ORDER BY date")
    List<Map<String, Object>> countByDateRange(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);
}
