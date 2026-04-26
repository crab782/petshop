package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.ShopStatisticsMonthly;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface ShopStatisticsMonthlyMapper extends BaseMapper<ShopStatisticsMonthly> {
    
    @Select("SELECT * FROM `shop_statistics_monthly` WHERE shop_id = #{shopId} AND statistics_year = #{year} AND statistics_month = #{month}")
    ShopStatisticsMonthly selectByShopIdAndMonth(@Param("shopId") Integer shopId, @Param("year") Integer year, @Param("month") Integer month);

    @Select("SELECT * FROM `shop_statistics_monthly` WHERE shop_id = #{shopId} AND statistics_year = #{year} ORDER BY statistics_month DESC")
    List<ShopStatisticsMonthly> selectByShopIdAndYear(@Param("shopId") Integer shopId, @Param("year") Integer year);

    @Select("SELECT * FROM `shop_statistics_monthly` WHERE shop_id = #{shopId} ORDER BY statistics_year DESC, statistics_month DESC LIMIT #{limit}")
    List<ShopStatisticsMonthly> selectRecentMonths(@Param("shopId") Integer shopId, @Param("limit") Integer limit);
}
