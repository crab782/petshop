package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.ShopSetting;
import org.apache.ibatis.annotations.Mapper;

/**
 * 店铺设置 Mapper 接口
 */
@Mapper
public interface ShopSettingMapper extends BaseMapper<ShopSetting> {
}
