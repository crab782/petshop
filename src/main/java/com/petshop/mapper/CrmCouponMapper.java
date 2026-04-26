package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.CrmCoupon;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import java.util.List;

@Mapper
public interface CrmCouponMapper extends BaseMapper<CrmCoupon> {
    
    @Select("SELECT * FROM `crm_coupon` WHERE coupon_type = #{couponType}")
    List<CrmCoupon> selectByType(@Param("couponType") String couponType);
    
    @Select("SELECT * FROM `crm_coupon` WHERE status = 'active' AND NOW() BETWEEN valid_from AND valid_to")
    List<CrmCoupon> selectAllValid();
    
    @Select("SELECT * FROM `crm_coupon` WHERE campaign_id = #{campaignId}")
    List<CrmCoupon> selectByCampaignId(@Param("campaignId") Integer campaignId);
}
