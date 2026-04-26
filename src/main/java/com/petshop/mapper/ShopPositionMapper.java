package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.ShopPosition;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface ShopPositionMapper extends BaseMapper<ShopPosition> {
    
    @Select("SELECT * FROM `shop_position` WHERE shop_id = #{shopId}")
    List<ShopPosition> selectByShopId(@Param("shopId") Integer shopId);

    @Select("SELECT * FROM `shop_position` WHERE shop_id = #{shopId} AND position_code = #{code}")
    ShopPosition selectByShopIdAndCode(@Param("shopId") Integer shopId, @Param("code") String code);

    @Select("SELECT * FROM `shop_position` WHERE shop_id = #{shopId} AND status = #{status} ORDER BY sort_order ASC")
    List<ShopPosition> selectByShopIdAndStatus(@Param("shopId") Integer shopId, @Param("status") String status);
}
