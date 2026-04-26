package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.ShopPromotion;
import org.apache.ibatis.annotations.Mapper;

/**
 * 店铺优惠活动 Mapper 接口
 */
@Mapper
public interface ShopPromotionMapper extends BaseMapper<ShopPromotion> {
}
