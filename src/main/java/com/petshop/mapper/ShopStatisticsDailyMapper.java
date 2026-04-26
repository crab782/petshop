package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.ShopStatisticsDaily;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Mapper
public interface ShopStatisticsDailyMapper extends BaseMapper<ShopStatisticsDaily> {
    
    @Select("SELECT * FROM `shop_statistics_daily` WHERE shop_id = #{shopId} AND statistics_date = #{date}")
    ShopStatisticsDaily selectByShopIdAndDate(@Param("shopId") Integer shopId, @Param("date") LocalDate date);

    @Select("SELECT * FROM `shop_statistics_daily` WHERE shop_id = #{shopId} AND statistics_date BETWEEN #{startDate} AND #{endDate} ORDER BY statistics_date DESC")
    List<ShopStatisticsDaily> selectByShopIdAndDateRange(@Param("shopId") Integer shopId, @Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    @Select("SELECT SUM(total_revenue) FROM `shop_statistics_daily` WHERE shop_id = #{shopId} AND statistics_date BETWEEN #{startDate} AND #{endDate}")
    BigDecimal sumRevenueByDateRange(@Param("shopId") Integer shopId, @Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);
}
