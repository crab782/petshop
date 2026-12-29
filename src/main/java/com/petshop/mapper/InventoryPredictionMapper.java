package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.InventoryPrediction;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;

@Mapper
public interface InventoryPredictionMapper extends BaseMapper<InventoryPrediction> {

    @Select("SELECT COALESCE(SUM(poi.quantity), 0) FROM product_order_item poi " +
            "JOIN product p ON poi.product_id = p.id " +
            "WHERE p.merchant_id = #{merchantId} AND poi.product_id = #{productId} " +
            "AND poi.created_at >= #{since}")
    Integer sumSalesSince(@Param("merchantId") Long merchantId,
                          @Param("productId") Long productId,
                          @Param("since") LocalDateTime since);

    @Select("SELECT COALESCE(SUM(poi.quantity), 0) FROM product_order_item poi " +
            "JOIN product p ON poi.product_id = p.id " +
            "WHERE p.merchant_id = #{merchantId} AND poi.product_id = #{productId} " +
            "AND poi.created_at >= #{start} AND poi.created_at < #{end}")
    Integer sumSalesBetween(@Param("merchantId") Long merchantId,
                            @Param("productId") Long productId,
                            @Param("start") LocalDateTime start,
                            @Param("end") LocalDateTime end);
}
