package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.ShopStatistics;
import org.apache.ibatis.annotations.Mapper;

/**
 * 店铺统计 Mapper 接口
 */
@Mapper
public interface ShopStatisticsMapper extends BaseMapper<ShopStatistics> {
}
