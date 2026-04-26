package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.ShopPricing;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface ShopPricingMapper extends BaseMapper<ShopPricing> {
    
    @Select("SELECT * FROM `shop_pricing` WHERE shop_id = #{shopId}")
    List<ShopPricing> selectByShopId(@Param("shopId") Integer shopId);

    @Select("SELECT * FROM `shop_pricing` WHERE shop_id = #{shopId} AND pricing_code = #{code}")
    ShopPricing selectByShopIdAndCode(@Param("shopId") Integer shopId, @Param("code") String code);

    @Select("SELECT * FROM `shop_pricing` WHERE shop_id = #{shopId} AND status = #{status} ORDER BY priority DESC")
    List<ShopPricing> selectByShopIdAndStatus(@Param("shopId") Integer shopId, @Param("status") String status);
}
