package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.ShopDataWarning;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface ShopDataWarningMapper extends BaseMapper<ShopDataWarning> {
    
    @Select("SELECT * FROM `shop_data_warning` WHERE shop_id = #{shopId} AND is_handled = #{isHandled}")
    List<ShopDataWarning> selectByShopIdAndHandledStatus(@Param("shopId") Integer shopId, @Param("isHandled") Boolean isHandled);

    @Select("SELECT * FROM `shop_data_warning` WHERE shop_id = #{shopId} AND warning_level = #{level} ORDER BY created_at DESC")
    List<ShopDataWarning> selectByShopIdAndLevel(@Param("shopId") Integer shopId, @Param("level") String level);

    @Select("SELECT COUNT(*) FROM `shop_data_warning` WHERE shop_id = #{shopId} AND is_handled = 0")
    Integer countUnhandledWarnings(@Param("shopId") Integer shopId);

    @Select("SELECT * FROM `shop_data_warning` WHERE merchant_id = #{merchantId} ORDER BY created_at DESC LIMIT #{limit}")
    List<ShopDataWarning> selectRecentByMerchantId(@Param("merchantId") Integer merchantId, @Param("limit") Integer limit);
}
