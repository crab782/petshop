package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.Coupon;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.util.List;

@Mapper
public interface CouponMapper extends BaseMapper<Coupon> {

    @Select("SELECT * FROM coupon WHERE status = 'active' AND CURDATE() BETWEEN valid_from AND valid_to AND issued_quantity < total_quantity")
    List<Coupon> selectAvailableCoupons();

    @Select("SELECT * FROM coupon WHERE merchant_id = #{merchantId} AND status = 'active'")
    List<Coupon> selectByMerchantId(@Param("merchantId") Long merchantId);

    @Select("SELECT * FROM coupon WHERE coupon_code = #{couponCode}")
    Coupon selectByCouponCode(@Param("couponCode") String couponCode);

    @Update("UPDATE coupon SET issued_quantity = issued_quantity + 1 WHERE id = #{id} AND issued_quantity < total_quantity")
    int incrementIssuedQuantity(@Param("id") Long id);

    @Update("UPDATE coupon SET used_quantity = used_quantity + 1 WHERE id = #{id}")
    int incrementUsedQuantity(@Param("id") Long id);

    @Select("SELECT COUNT(*) FROM coupon_user WHERE coupon_id = #{couponId} AND user_id = #{userId}")
    int countUserClaimed(@Param("couponId") Long couponId, @Param("userId") Long userId);
}
