package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.CrmCouponInstance;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import java.util.List;

@Mapper
public interface CrmCouponInstanceMapper extends BaseMapper<CrmCouponInstance> {
    
    @Select("SELECT * FROM `crm_coupon_instance` WHERE user_id = #{userId} ORDER BY obtained_at DESC")
    List<CrmCouponInstance> selectByUserId(@Param("userId") Integer userId);
    
    @Select("SELECT * FROM `crm_coupon_instance` WHERE user_id = #{userId} AND status = 'unused' AND NOW() BETWEEN valid_from AND valid_to")
    List<CrmCouponInstance> selectAvailableByUserId(@Param("userId") Integer userId);
    
    @Select("SELECT * FROM `crm_coupon_instance` WHERE coupon_id = #{couponId}")
    List<CrmCouponInstance> selectByCouponId(@Param("couponId") Integer couponId);
    
    @Select("SELECT * FROM `crm_coupon_instance` WHERE order_id = #{orderId}")
    CrmCouponInstance selectByOrderId(@Param("orderId") Integer orderId);
}
