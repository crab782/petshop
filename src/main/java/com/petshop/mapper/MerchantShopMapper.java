package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.MerchantShop;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

@Mapper
public interface MerchantShopMapper extends BaseMapper<MerchantShop> {
    
    @Select("SELECT * FROM `merchant_shop` WHERE merchant_id = #{merchantId}")
    MerchantShop selectByMerchantId(@Param("merchantId") Integer merchantId);

    @Select("SELECT * FROM `merchant_shop` WHERE shop_name = #{shopName}")
    MerchantShop selectByShopName(@Param("shopName") String shopName);
}
